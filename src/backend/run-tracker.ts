import { applyFix, begin, EMPTY_RUN, Fix, halt, restore, Run } from "@/lib/run";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { isRunningInExpoGo } from "expo";
import * as Location from "expo-location";
import { Pedometer } from "expo-sensors";
import * as TaskManager from "expo-task-manager";
import { PermissionsAndroid, Platform } from "react-native";
import { UserError } from "./errors";

/**
 * Perekam lari. Hidup di luar layar, jadi tetap bekerja saat menu lain dibuka atau layar HP mati.
 * Setiap posisi GPS langsung disimpan ke HP, sehingga sesi bisa dipulihkan bila aplikasi tertutup.
 */
const TASK = "fitsync-lari";
const KEY = "fitsync.run";

/** Expo Go di Android tidak menyediakan layanan latar belakang */
export const canRunInBackground =
  Platform.OS === "android" && !isRunningInExpoGo();

let run: Run = EMPTY_RUN;
const listeners = new Set<() => void>();
export const getRun = () => run;
export function subscribeRun(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
function set(next: Run) {
  if (next === run) return;
  run = next;
  listeners.forEach((l) => l());
}

let writing: Promise<unknown> = Promise.resolve();
/** Penulisan diantrekan agar keadaan lama tidak pernah menimpa yang baru */
function persist(): Promise<unknown> {
  writing = writing
    .then(() => AsyncStorage.setItem(KEY, JSON.stringify(run)))
    .catch(() => {});
  return writing;
}

let loading: Promise<void> | null = null;
/** Memuat sesi yang tersimpan di HP, sekali setiap aplikasi dibuka */
export function loadRun(): Promise<void> {
  loading ??= (async () => {
    const text = await AsyncStorage.getItem(KEY).catch(() => null);
    if (!text) return;
    const saved: Run = { ...EMPTY_RUN, ...JSON.parse(text) };
    const tracking =
      canRunInBackground &&
      (await Location.hasStartedLocationUpdatesAsync(TASK).catch(() => false));
    set(restore(saved, Date.now(), tracking));
    if (run.status === "running") watchSteps();
    await persist();
  })();
  return loading;
}

function receive(locations: Location.LocationObject[]) {
  let next = run;
  for (const l of locations) {
    const fix: Fix = {
      lat: l.coords.latitude,
      lng: l.coords.longitude,
      t: l.timestamp,
      acc: l.coords.accuracy,
      speed: l.coords.speed,
    };
    next = applyFix(next, fix);
  }
  set(next);
  return persist();
}

if (canRunInBackground) {
  TaskManager.defineTask<{ locations: Location.LocationObject[] }>(
    TASK,
    async ({ data, error }) => {
      if (error || !data) return;
      await loadRun();
      await receive(data.locations);
    },
  );
}

let watcher: Location.LocationSubscription | null = null;
async function startGps() {
  const options: Location.LocationOptions = {
    accuracy: Location.Accuracy.BestForNavigation,
    timeInterval: 2000,
    distanceInterval: 0,
  };
  if (!canRunInBackground) {
    watcher = await Location.watchPositionAsync(options, (l) => {
      receive([l]);
    });
    return;
  }
  await Location.startLocationUpdatesAsync(TASK, {
    ...options,
    deferredUpdatesInterval: 10_000, // layar mati: dikirim per 10 detik agar hemat baterai
    foregroundService: {
      notificationTitle: "FitSync sedang merekam larimu",
      notificationBody: "Perekaman tetap berjalan saat layar mati.",
      notificationColor: "#4688BD",
    },
  });
}
async function stopGps() {
  watcher?.remove();
  watcher = null;
  if (
    canRunInBackground &&
    (await Location.hasStartedLocationUpdatesAsync(TASK))
  )
    await Location.stopLocationUpdatesAsync(TASK);
}

let stepWatcher: { remove: () => void } | null = null;
/**
 * Sensor memberi hitungan yang terus bertambah. Saat layar mati Android menjeda kabarnya,
 * lalu mengirim jumlah terbaru begitu layar menyala, sehingga selisihnya tetap masuk.
 */
function watchSteps() {
  stepWatcher?.remove();
  stepWatcher = null;
  const before = run.steps;
  let first: number | null = null;
  try {
    stepWatcher = Pedometer.watchStepCount(({ steps }) => {
      first ??= steps;
      if (run.status === "running")
        set({ ...run, steps: before + steps - first });
    });
  } catch {
    // HP tanpa sensor langkah: nanti dipakai perkiraan dari jarak
  }
}

async function askPermissions() {
  const place = await Location.requestForegroundPermissionsAsync();
  if (!place.granted)
    throw new UserError(
      place.canAskAgain
        ? "FitSync perlu izin lokasi untuk mengukur larimu. Tekan Mulai lagi, lalu izinkan."
        : "Izin lokasi ditolak. Buka Pengaturan HP, Aplikasi, FitSync, Izin, Lokasi, lalu izinkan.",
    );
  if (place.android?.accuracy === "coarse")
    throw new UserError(
      "Izin lokasi masih perkiraan. Di Pengaturan HP, aktifkan Gunakan lokasi akurat untuk FitSync.",
    );
  if (!(await Location.hasServicesEnabledAsync()))
    throw new UserError(
      "GPS masih mati. Nyalakan Lokasi di HP, lalu coba lagi.",
    );
  // Dua izin berikut boleh ditolak: lari tetap bisa direkam
  await Pedometer.requestPermissionsAsync().catch(() => null);
  if (Platform.OS === "android" && Number(Platform.Version) >= 33)
    await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
    ).catch(() => null);
}

/** Mulai, atau Lanjutkan bila sesi sedang dihentikan */
export async function startRun(uid: string) {
  await loadRun();
  if (run.status === "running") return;
  await askPermissions();
  const previous = run;
  set(begin(run, uid, Date.now()));
  try {
    await startGps();
  } catch (e) {
    set(previous); // jangan sampai waktu berjalan padahal GPS gagal menyala
    throw e;
  }
  watchSteps();
  await persist();
}

export async function stopRun() {
  if (run.status !== "running") return;
  set(halt(run, Date.now()));
  stepWatcher?.remove();
  stepWatcher = null;
  await persist();
  await stopGps();
}

/** Mengosongkan perekam. Riwayat yang sudah disimpan tidak terpengaruh. */
export async function resetRun() {
  stepWatcher?.remove();
  stepWatcher = null;
  set(EMPTY_RUN);
  await persist();
  await stopGps();
}
