import type { Goal, WorkoutPlace, WorkoutSession } from "@/backend/types";
import { Exercise, ExerciseId, exerciseOf } from "@/data/exercises";
import { PROGRAMS } from "@/data/programs";
import { addDays, fromKey } from "./date";
import { num } from "./format";

/** Aturan tiap pencapaian: rentang repetisi gerakan berbeban, set, dan istirahat antarset */
const RULES: Record<
  Goal,
  { reps: [number, number]; sets: number; restSec: number }
> = {
  bulking: { reps: [8, 12], sets: 3, restSec: 90 },
  cutting: { reps: [12, 15], sets: 3, restSec: 45 },
  maintenance: { reps: [10, 14], sets: 2, restSec: 60 },
};

/** Jumlah latihan kekuatan seminggu yang harus selesai agar beban naik minggu berikutnya */
export const NEEDED = 2;
const MAX_JUMP = 0.1; // ACSM 2009: kenaikan beban 2 sampai 10 persen
const PUSHUP_LEVEL = 5; // mulai level ini push-up lutut diganti push-up penuh
const THIRD_SET_LEVEL = 3; // dua minggu pertama cukup 2 set agar badan beradaptasi

const daysBetween = (a: string, b: string) =>
  Math.round((fromKey(b).getTime() - fromKey(a).getTime()) / 86_400_000);

/** Posisi hari ini dalam program: minggu ke berapa (mulai 1) dan hari ke berapa (0 sampai 6) */
export function programDay(startDate: string, today: string) {
  const n = Math.max(0, daysBetween(startDate, today));
  return { week: Math.floor(n / 7) + 1, day: n % 7 };
}

const strengthIn = (logs: WorkoutSession[], from: string) =>
  logs
    .filter(
      (l) =>
        l.kind === "strength" && l.date >= from && l.date <= addDays(from, 6),
    )
    .sort((a, b) => a.date.localeCompare(b.date));

/**
 * Level beban. Naik satu setiap minggu bila latihan kekuatan minggu itu diselesaikan
 * dan latihan terakhirnya tidak terasa terlalu berat. Turun satu bila seminggu penuh tidak berlatih.
 */
export function levelOf(
  logs: WorkoutSession[],
  startDate: string,
  today: string,
): number {
  let level = 1;
  const { week } = programDay(startDate, today);
  for (let w = 0; w < week - 1; w++) {
    const done = strengthIn(logs, addDays(startDate, w * 7));
    if (done.length === 0) level = Math.max(1, level - 1);
    else if (done.length >= NEEDED && done.at(-1)?.effort !== "hard")
      level += 1;
  }
  return level;
}

/** Banyaknya latihan kekuatan yang sudah selesai minggu ini */
export function doneThisWeek(
  logs: WorkoutSession[],
  startDate: string,
  today: string,
) {
  const { week } = programDay(startDate, today);
  return strengthIn(logs, addDays(startDate, (week - 1) * 7)).length;
}

/**
 * Menaikkan beban satu tingkat. Berat ditambah bila lonjakannya paling banyak 10 persen.
 * Bila alat hanya bisa naik lebih besar dari itu, repetisi ditambah dulu sampai batas atas.
 */
export function heavier(
  kg: number,
  reps: number,
  range: [number, number],
  step: number,
) {
  if (step / kg <= MAX_JUMP || reps >= range[1])
    return { kg: kg + step, reps: range[0] };
  return { kg, reps: Math.min(range[1], reps + 2) };
}

export type Target = {
  id: ExerciseId;
  sets: number;
  amount: number; // repetisi, detik, atau menit, mengikuti measure
  kg: number; // 0 bila tanpa beban
  firstTime: boolean; // pengguna belum pernah memilih berat untuk gerakan ini
  restSec: number;
};

function loadTarget(
  ex: Exercise & { load: NonNullable<Exercise["load"]> },
  id: ExerciseId,
  range: [number, number],
  level: number,
  logs: WorkoutSession[],
  addsSet: boolean,
) {
  const last = [...logs]
    .sort((a, b) => b.date.localeCompare(a.date))
    .flatMap((l) =>
      l.exercises
        .filter((e) => e.id === id && e.kg > 0)
        .map((e) => ({ ...e, level: l.level })),
    )[0];
  if (!last) return { kg: ex.load.start, amount: range[0], firstTime: true };

  let kg = last.kg;
  // Repetisi dari pencapaian lain disesuaikan ke rentang yang sekarang
  let reps = Math.min(range[1], Math.max(range[0], last.amount));
  for (let i = last.level + 1; i <= level; i++)
    // Saat set bertambah, beban dan repetisi ditahan agar kenaikannya tidak dobel
    if (!(addsSet && i === THIRD_SET_LEVEL))
      ({ kg, reps } = heavier(kg, reps, range, ex.load.step));
  for (let i = level; i < last.level; i++)
    kg = Math.max(
      Math.min(last.kg, ex.load.step),
      Math.floor((kg * 0.95) / ex.load.step) * ex.load.step,
    );
  return { kg, amount: reps, firstTime: false };
}

export function targetOf(
  planned: ExerciseId,
  goal: Goal,
  level: number,
  logs: WorkoutSession[],
): Target {
  const id =
    planned === "pushup" && level < PUSHUP_LEVEL ? "pushupKnee" : planned;
  const ex = exerciseOf(id);
  const rule = RULES[goal];
  const addsSet = rule.sets > 2 && !ex.oneSet;
  const held = addsSet && level >= THIRD_SET_LEVEL ? 1 : 0;
  const growth = id === "pushup" ? level - PUSHUP_LEVEL : level - 1 - held;
  const [start, plus, max] = ex.amount;
  const sets = ex.oneSet ? 1 : level < THIRD_SET_LEVEL ? 2 : rule.sets;
  const base = { id, restSec: rule.restSec, kg: 0, firstTime: false };

  if (ex.load)
    return {
      ...base,
      sets,
      ...loadTarget(
        { ...ex, load: ex.load },
        id,
        rule.reps,
        level,
        logs,
        addsSet,
      ),
    };
  if (plus === 0) return { ...base, sets: 2, amount: start, restSec: 15 };
  const amount = Math.min(max, start + plus * growth);
  // Setelah mencapai batas atas, satu set ditambahkan
  const extra = !ex.oneSet && start + plus * growth > max ? 1 : 0;
  return { ...base, sets: sets + extra, amount };
}

/** Rencana dan target untuk satu tanggal */
export function planFor(
  goal: Goal,
  place: WorkoutPlace,
  startDate: string,
  date: string,
  logs: WorkoutSession[],
) {
  const { week, day } = programDay(startDate, date);
  const level = levelOf(logs, startDate, date);
  const plan = PROGRAMS[goal][place][day];
  const targets = plan.exercises.map((id) => targetOf(id, goal, level, logs));
  return { ...plan, week, day, level, targets };
}

export type TodayPlan = ReturnType<typeof planFor>;

/** Tujuh hari program pada minggu berjalan, untuk deretan hari di layar */
export function weekPlan(
  goal: Goal,
  place: WorkoutPlace,
  startDate: string,
  today: string,
) {
  const { week } = programDay(startDate, today);
  const first = addDays(startDate, (week - 1) * 7);
  return PROGRAMS[goal][place].map((plan, i) => ({
    date: addDays(first, i),
    kind: plan.kind,
    title: plan.title,
  }));
}

const kgText = (kg: number) => `${num(kg, Number.isInteger(kg) ? 0 : 1)} kg`;

/** Contoh: "3 set x 8 repetisi, 5 kg per tangan" */
export function targetText(t: Target): string {
  const ex = exerciseOf(t.id);
  if (ex.measure === "run") return `${t.amount} menit di menu Lari`;
  const side = ex.perSide ? " per kaki" : "";
  if (ex.measure === "time")
    return ex.oneSet
      ? `${Math.round(t.amount / 60)} menit`
      : `${t.sets} set x ${t.amount} detik${ex.perSide ? " bergantian kaki" : ""}`;
  const load = ex.load ? `, ${kgText(t.kg)} ${ex.load.note}` : "";
  return `${t.sets} set x ${t.amount} repetisi${side}${load}`;
}

/** Perkiraan lama latihan dalam menit, termasuk istirahat antarset */
export function minutesOf(targets: Target[]): number {
  const sec = targets.reduce((total, t) => {
    const ex = exerciseOf(t.id);
    if (ex.measure === "run") return total + t.amount * 60;
    const one =
      ex.measure === "time" ? t.amount : t.amount * 4 * (ex.perSide ? 2 : 1);
    return total + t.sets * (one + (ex.oneSet ? 0 : t.restSec));
  }, 0);
  return Math.max(1, Math.round(sec / 60));
}
