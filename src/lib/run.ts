import type { Profile, RunSession } from "@/backend/types";
import { toKey } from "./date";

/** Satu posisi dari GPS. t dalam milidetik, acc (akurasi) dalam meter, speed dalam meter per detik. */
export type Fix = {
  lat: number;
  lng: number;
  t: number;
  acc: number | null;
  speed: number | null;
};

/** Keadaan satu sesi lari yang sedang direkam. Seluruhnya bisa disimpan sebagai JSON. */
export type Run = {
  uid: string | null;
  status: "idle" | "running" | "stopped";
  startedAt: number | null; // saat Mulai pertama kali ditekan
  activeMs: number; // durasi dari bagian yang sudah dihentikan
  since: number | null; // awal bagian yang sedang berjalan
  lastSeen: number | null; // waktu posisi GPS terakhir diterima
  accuracy: number | null;
  distanceM: number;
  anchor: { lat: number; lng: number; t: number } | null; // titik terakhir yang dihitung
  trail: { t: number; d: number }[]; // jarak 30 detik terakhir, untuk kecepatan saat ini
  steps: number;
  route: number[]; // lat, lng, lat, lng, ...
  routeGapM: number;
  interrupted: boolean; // perekaman pernah terputus, misalnya HP mati
};

export const EMPTY_RUN: Run = {
  uid: null,
  status: "idle",
  startedAt: null,
  activeMs: 0,
  since: null,
  lastSeen: null,
  accuracy: null,
  distanceM: 0,
  anchor: null,
  trail: [],
  steps: 0,
  route: [],
  routeGapM: 10,
  interrupted: false,
};

const MAX_ACCURACY_M = 30; // posisi yang lebih kabur dari ini dibuang
const MAX_SPEED = 10; // m/detik (36 km/jam). Lebih cepat dari ini dianggap GPS melompat
const STILL_SPEED = 0.4; // m/detik. Di bawah ini dianggap berdiri diam
// Perpindahan terkecil yang dihitung. Dipilih lewat simulasi: terlalu kecil membuat
// goyangan GPS ikut terhitung, sehingga jarak menjadi terlalu jauh.
const MIN_MOVE_M = 12;
const MIN_MOVE_STILL_M = 25;
const TRAIL_MS = 30_000;
const MAX_ROUTE_POINTS = 200;
const GAP_MS = 120_000;
export const RUN_KMH = 7; // rata-rata mulai dari sini dicatat sebagai lari, di bawahnya jalan

/** Jarak dua koordinat di permukaan bumi dalam meter (rumus Haversine) */
export function haversineM(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * 6_371_000 * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Menambah titik rute. Bila sudah penuh, separuh titik dibuang agar ukurannya selalu kecil. */
function addToRoute(run: Run, p: { lat: number; lng: number }) {
  const { route, routeGapM } = run;
  const n = route.length;
  if (
    n > 0 &&
    haversineM({ lat: route[n - 2], lng: route[n - 1] }, p) < routeGapM
  )
    return { route, routeGapM };
  const next = [...route, Number(p.lat.toFixed(5)), Number(p.lng.toFixed(5))];
  if (next.length / 2 <= MAX_ROUTE_POINTS) return { route: next, routeGapM };
  return {
    route: next.filter((_, i) => Math.floor(i / 2) % 2 === 0),
    routeGapM: routeGapM * 2,
  };
}

/** Memasukkan satu posisi GPS. Posisi kabur, lompatan, dan goyangan saat diam tidak menambah jarak. */
export function applyFix(run: Run, fix: Fix): Run {
  if (run.status !== "running" || run.since === null) return run;
  if (run.lastSeen !== null && fix.t <= run.lastSeen) return run; // ganda
  const seen: Run = { ...run, lastSeen: fix.t, accuracy: fix.acc };
  // Posisi pertama sering berupa lokasi lama yang masih tersimpan di HP, jadi tidak dipakai
  if (run.lastSeen === null) return seen;
  if (fix.acc === null || fix.acc > MAX_ACCURACY_M) return seen;

  const here = { lat: fix.lat, lng: fix.lng, t: fix.t };
  if (!run.anchor)
    return {
      ...seen,
      anchor: here,
      trail: [{ t: fix.t, d: run.distanceM }],
      ...addToRoute(run, here),
    };

  const moved = haversineM(run.anchor, here);
  const still = fix.speed !== null && fix.speed < STILL_SPEED;
  const minimum = still
    ? Math.max(MIN_MOVE_STILL_M, fix.acc * 3)
    : Math.max(MIN_MOVE_M, fix.acc * 2);
  if (moved < minimum) return seen;
  if (moved / ((fix.t - run.anchor.t) / 1000) > MAX_SPEED) return seen;

  const distanceM = run.distanceM + moved;
  return {
    ...seen,
    distanceM,
    anchor: here,
    trail: [
      ...run.trail.filter((p) => fix.t - p.t <= TRAIL_MS),
      { t: fix.t, d: distanceM },
    ],
    ...addToRoute(run, here),
  };
}

export function begin(run: Run, uid: string, now: number): Run {
  return {
    ...(run.status === "stopped" ? run : EMPTY_RUN),
    uid,
    status: "running",
    startedAt: run.status === "stopped" ? run.startedAt : now,
    since: now,
    lastSeen: null,
    accuracy: null,
    anchor: null, // jarak selama berhenti tidak ikut dihitung
    trail: [],
    interrupted: false,
  };
}

export function halt(run: Run, now: number): Run {
  return {
    ...run,
    status: "stopped",
    activeMs: durationMs(run, now),
    since: null,
    anchor: null,
    trail: [],
  };
}

/**
 * Memulihkan sesi setelah aplikasi sempat tertutup.
 * Jeda pendek dianggap masih berjalan. Jeda panjang (HP mati, aplikasi dihentikan sistem)
 * dipotong pada posisi GPS terakhir, agar waktu mati tidak ikut terhitung sebagai lari.
 */
export function restore(run: Run, now: number, stillTracking: boolean): Run {
  if (run.status !== "running" || run.since === null) return run;
  const seen = run.lastSeen ?? run.since;
  if (stillTracking && now - seen <= GAP_MS) return run;
  const cut = { ...halt(run, seen), interrupted: true };
  return stillTracking && run.uid
    ? { ...begin(cut, run.uid, now), interrupted: true }
    : cut;
}

export const durationMs = (run: Run, now: number) =>
  run.activeMs + (run.since === null ? 0 : Math.max(0, now - run.since));

/** Kecepatan sekitar 30 detik terakhir dalam km/jam. Nol bila sudah 25 detik tidak bergerak. */
export function speedNow(run: Run, now: number): number {
  const first = run.trail[0];
  const last = run.trail.at(-1);
  if (!first || !last || last.t <= first.t || now - last.t > 25_000) return 0;
  return ((last.d - first.d) / (last.t - first.t)) * 3600;
}

/**
 * Kalori = MET x berat (kg) x jam (makalah, subbab 2.5).
 * Jalan 3,5 MET. Lari: MET disamakan dengan kecepatannya, jadi 8 km/jam = 8 MET.
 */
export function runKcal(kmh: number, weightKg: number, hours: number): number {
  if (kmh < 1) return 0;
  return (kmh >= RUN_KMH ? kmh : 3.5) * weightKg * hours;
}

/**
 * Langkah dari sensor HP. Sebagian HP berhenti menghitung langkah saat layar mati.
 * Bila hasil sensor kurang dari separuh yang wajar untuk jaraknya, dipakai perkiraan
 * dari jarak dan tinggi badan, dan ditandai sebagai perkiraan.
 */
export function countSteps(
  sensor: number,
  distanceM: number,
  kmh: number,
  heightCm: number,
): { steps: number; stepsEstimated: boolean } {
  const strideM = (heightCm / 100) * (kmh >= RUN_KMH ? 0.55 : 0.415);
  const guess = Math.round(distanceM / strideM);
  return distanceM >= 50 && sensor < guess / 2
    ? { steps: guess, stepsEstimated: true }
    : { steps: sensor, stepsEstimated: false };
}

/** Angka yang tampil di layar dan yang disimpan. Dihitung di satu tempat agar selalu sama. */
export function measure(run: Run, profile: Profile, now: number) {
  const ms = durationMs(run, now);
  const hours = ms / 3_600_000;
  const speedKmh = hours > 0 ? run.distanceM / 1000 / hours : 0;
  return {
    durationSec: Math.round(ms / 1000),
    distanceM: Math.round(run.distanceM),
    speedKmh: Math.round(speedKmh * 10) / 10,
    kcal: Math.round(runKcal(speedKmh, profile.weightKg, hours)),
    type: speedKmh >= RUN_KMH ? ("run" as const) : ("walk" as const),
    ...countSteps(run.steps, run.distanceM, speedKmh, profile.heightCm),
  };
}

/** Sesi siap simpan. ID dibuat dari waktu mulai: berapa kali pun lari sehari, tidak ada yang tertimpa. */
export function toSession(
  run: Run,
  profile: Profile,
  now: number,
): RunSession | null {
  if (run.startedAt === null) return null;
  return {
    id: `${profile.uid}_${run.startedAt}`,
    uid: profile.uid,
    date: toKey(new Date(run.startedAt)),
    startedAt: run.startedAt,
    ...measure(run, profile, now),
    route: run.route,
  };
}
