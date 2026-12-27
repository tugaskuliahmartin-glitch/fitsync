/**
 * Kerangka figur animasi latihan, dilihat dari samping dan menghadap ke kanan.
 * Setiap pose cukup menyebut letak pinggul, tangan, dan kaki. Letak siku dan lutut dihitung
 * otomatis, sehingga panjang lengan dan kaki selalu tetap dan telapak tidak bergeser.
 */
export type Vec = [number, number];

export type Pose = {
  hip: Vec;
  /** Arah badan dalam derajat: 0 tegak, 90 telungkup, -90 telentang */
  torso: number;
  /** Arah kepala. Kosong berarti mengikuti badan */
  head?: number;
  hand: Vec;
  hand2?: Vec; // sisi jauh. Kosong berarti sama dengan sisi dekat
  foot: Vec;
  foot2?: Vec;
  /** Arah telapak kaki dalam derajat: 0 ke kanan, 90 ke bawah */
  toe?: number;
  toe2?: number;
};

/** Arah tekuk: 1 atau -1 */
export type Bend = { elbow: 1 | -1; knee: 1 | -1 };

const TORSO = 44;
const UPPER_ARM = 22;
const FOREARM = 21;
const THIGH = 31;
const SHIN = 31;
const FOOT = 11;
const NECK = 17;

const rad = (deg: number) => (deg * Math.PI) / 180;
const along = (from: Vec, deg: number, length: number): Vec => [
  from[0] + Math.sin(rad(deg)) * length,
  from[1] - Math.cos(rad(deg)) * length,
];

/** Mencari sendi tengah (siku atau lutut) dari dua ujung yang diketahui */
function joint(a: Vec, b: Vec, l1: number, l2: number, side: 1 | -1) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const raw = Math.hypot(dx, dy) || 0.001;
  const d = Math.min(l1 + l2 - 0.01, Math.max(Math.abs(l1 - l2) + 0.01, raw));
  const ux = dx / raw;
  const uy = dy / raw;
  const m = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - m * m)) * side;
  const middle: Vec = [a[0] + ux * m - uy * h, a[1] + uy * m + ux * h];
  const end: Vec = [a[0] + ux * d, a[1] + uy * d];
  return { middle, end };
}

export type Skeleton = ReturnType<typeof solve>;

export function solve(p: Pose, bend: Bend) {
  const shoulder = along(p.hip, p.torso, TORSO);
  const head = along(shoulder, p.head ?? p.torso, NECK);
  const arm = (hand: Vec) =>
    joint(shoulder, hand, UPPER_ARM, FOREARM, bend.elbow);
  const leg = (foot: Vec, toe: number) => {
    const j = joint(p.hip, foot, THIGH, SHIN, bend.knee);
    const tip: Vec = [
      j.end[0] + Math.cos(rad(toe)) * FOOT,
      j.end[1] + Math.sin(rad(toe)) * FOOT,
    ];
    return { ...j, tip };
  };
  return {
    hip: p.hip,
    shoulder,
    head,
    arm: arm(p.hand),
    arm2: arm(p.hand2 ?? p.hand),
    leg: leg(p.foot, p.toe ?? 0),
    leg2: leg(p.foot2 ?? p.foot, p.toe2 ?? p.toe ?? 0),
  };
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mixVec = (a: Vec, b: Vec, t: number): Vec => [
  mix(a[0], b[0], t),
  mix(a[1], b[1], t),
];

/** Pose di antara dua pose. t dari 0 sampai 1. */
export function blend(a: Pose, b: Pose, t: number): Pose {
  return {
    hip: mixVec(a.hip, b.hip, t),
    torso: mix(a.torso, b.torso, t),
    head: mix(a.head ?? a.torso, b.head ?? b.torso, t),
    hand: mixVec(a.hand, b.hand, t),
    hand2: mixVec(a.hand2 ?? a.hand, b.hand2 ?? b.hand, t),
    foot: mixVec(a.foot, b.foot, t),
    foot2: mixVec(a.foot2 ?? a.foot, b.foot2 ?? b.foot, t),
    toe: mix(a.toe ?? 0, b.toe ?? 0, t),
    toe2: mix(a.toe2 ?? a.toe ?? 0, b.toe2 ?? b.toe ?? 0, t),
  };
}

/** Satu tahap gerakan: bergerak menuju `pose` selama `ms`, dengan aba-aba `cue` */
export type Frame = { pose: Pose; ms: number; cue: string };

/** Pose dan aba-aba pada waktu tertentu. Gerakan berulang terus. */
export function poseAt(frames: Frame[], timeMs: number) {
  const total = frames.reduce((sum, f) => sum + f.ms, 0);
  let t = timeMs % total;
  for (let i = 0; i < frames.length; i++) {
    const f = frames[i];
    if (t < f.ms) {
      const from = frames[(i + frames.length - 1) % frames.length].pose;
      const smooth = (1 - Math.cos((t / f.ms) * Math.PI)) / 2;
      return { pose: blend(from, f.pose, smooth), cue: f.cue };
    }
    t -= f.ms;
  }
  return { pose: frames[0].pose, cue: frames[0].cue };
}
