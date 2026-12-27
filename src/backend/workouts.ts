import type { ExerciseId } from "@/data/exercises";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { describeError } from "./errors";
import { db } from "./firebase";
import { readMine } from "./logs";
import { withTimeout } from "./profile";
import type { Goal, WorkoutPlace, WorkoutSession } from "./types";

/** Menyimpan pencapaian dan tempat latihan. Pencapaian sama dengan target di Profil dan Beranda. */
export const saveWorkoutSetup = (
  uid: string,
  goal: Goal,
  workout: { place: WorkoutPlace; startDate: string },
) =>
  withTimeout(
    setDoc(
      doc(db, "users", uid),
      { goal, workout, updatedAt: serverTimestamp() },
      { merge: true },
    ),
  );

/**
 * Latihan yang sedang dikerjakan hari ini. Disimpan di HP setiap satu set selesai,
 * agar tidak hilang bila aplikasi tertutup di tengah latihan.
 */
export type Progress = {
  uid: string;
  date: string;
  sets: Partial<Record<ExerciseId, number>>;
  kg: Partial<Record<ExerciseId, number>>;
};
const PROGRESS = "fitsync.workout.progress";

export async function readProgress(
  uid: string,
  date: string,
): Promise<Progress> {
  const text = await AsyncStorage.getItem(PROGRESS).catch(() => null);
  const saved: Progress | null = text ? JSON.parse(text) : null;
  return saved?.uid === uid && saved.date === date
    ? saved
    : { uid, date, sets: {}, kg: {} };
}
export const keepProgress = (p: Progress) =>
  AsyncStorage.setItem(PROGRESS, JSON.stringify(p));

/** Latihan selesai disimpan ke HP dulu, lalu dikirim ke Firestore bila ada internet */
const PENDING = "fitsync.workouts.pending";
async function readPending(): Promise<WorkoutSession[]> {
  const text = await AsyncStorage.getItem(PENDING);
  return text ? JSON.parse(text) : [];
}
const writePending = (list: WorkoutSession[]) =>
  AsyncStorage.setItem(PENDING, JSON.stringify(list));

let queue: Promise<unknown> = Promise.resolve();
function inOrder<T>(work: () => Promise<T>): Promise<T> {
  const result = queue.then(work, work);
  queue = result.catch(() => {});
  return result;
}

export const keepWorkout = (session: WorkoutSession) =>
  inOrder(async () => {
    const rest = (await readPending()).filter((w) => w.id !== session.id);
    await writePending([...rest, session]);
  });

const sendPending = (uid: string) =>
  inOrder(async () => {
    for (const w of (await readPending()).filter((x) => x.uid === uid)) {
      await withTimeout(setDoc(doc(db, "workout_logs", w.id), w));
      await writePending((await readPending()).filter((x) => x.id !== w.id));
    }
  });

/** Salinan riwayat di HP, agar level dan target tetap benar saat latihan tanpa internet */
const cacheKey = (uid: string) => `fitsync.workouts.${uid}`;

export async function getWorkouts(
  uid: string,
): Promise<{ logs: WorkoutSession[]; error: string }> {
  let error = "";
  let saved: WorkoutSession[];
  try {
    await sendPending(uid);
    saved = await readMine<WorkoutSession>("workout_logs", uid);
    await AsyncStorage.setItem(cacheKey(uid), JSON.stringify(saved));
  } catch (e) {
    error = describeError(e);
    const text = await AsyncStorage.getItem(cacheKey(uid)).catch(() => null);
    saved = text ? JSON.parse(text) : [];
  }
  const waiting = (await readPending()).filter((w) => w.uid === uid);
  const ids = new Set(waiting.map((w) => w.id));
  return {
    logs: [...waiting, ...saved.filter((w) => !ids.has(w.id))],
    error,
  };
}
