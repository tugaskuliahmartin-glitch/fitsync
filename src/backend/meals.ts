import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  deleteDoc,
  doc,
  getDocFromServer,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { describeError } from "./errors";
import { db } from "./firebase";
import { readMine } from "./logs";
import { withTimeout } from "./profile";
import type { Avoid, Goal, Meal } from "./types";

/** Menyimpan pencapaian atau bahan yang dihindari. Pencapaian sama dengan di Beranda dan Latihan. */
export const saveFoodChoice = (
  uid: string,
  choice: { goal?: Goal; avoid?: Avoid[] },
) =>
  withTimeout(
    setDoc(
      doc(db, "users", uid),
      { ...choice, updatedAt: serverTimestamp() },
      { merge: true },
    ),
  );

/**
 * Perubahan disimpan ke HP dulu, baru dikirim ke Firestore.
 * meal kosong berarti catatan dengan id itu harus dihapus.
 */
type Change = { uid: string; id: string; meal: Meal | null };
const PENDING = "fitsync.meals.pending";
async function readPending(): Promise<Change[]> {
  const text = await AsyncStorage.getItem(PENDING);
  return text ? JSON.parse(text) : [];
}
const writePending = (list: Change[]) =>
  AsyncStorage.setItem(PENDING, JSON.stringify(list));

let queue: Promise<unknown> = Promise.resolve();
/** Perubahan daftar dijalankan satu per satu agar tidak ada catatan yang hilang */
function inOrder<T>(work: () => Promise<T>): Promise<T> {
  const result = queue.then(work, work);
  queue = result.catch(() => {});
  return result;
}

/** Hanya perubahan terakhir untuk setiap catatan yang perlu dikirim */
const keep = (change: Change) =>
  inOrder(async () => {
    const rest = (await readPending()).filter((c) => c.id !== change.id);
    await writePending([...rest, change]);
  });
export const keepMeal = (meal: Meal) =>
  keep({ uid: meal.uid, id: meal.id, meal });
export const removeMeal = (meal: Meal) =>
  keep({ uid: meal.uid, id: meal.id, meal: null });

async function send({ id, meal }: Change) {
  const ref = doc(db, "meal_logs", id);
  if (meal) return withTimeout(setDoc(ref, meal));
  // Aturan Firestore menolak penghapusan dokumen yang tidak ada, jadi diperiksa dulu
  const snap = await withTimeout(getDocFromServer(ref));
  if (snap.exists()) await withTimeout(deleteDoc(ref));
}

/** Mengirim perubahan yang menunggu. Dipanggil juga oleh Beranda sebelum membaca catatan. */
export const sendMeals = (uid: string) =>
  inOrder(async () => {
    for (const c of (await readPending()).filter((x) => x.uid === uid)) {
      await send(c);
      await writePending((await readPending()).filter((x) => x.id !== c.id));
    }
  });

/** Salinan catatan di HP, agar sisa kalori tetap benar tanpa internet */
const cacheKey = (uid: string) => `fitsync.meals.${uid}`;

export async function getMeals(
  uid: string,
): Promise<{ meals: Meal[]; error: string }> {
  let error = "";
  let saved: Meal[];
  try {
    await sendMeals(uid);
    saved = await readMine<Meal>("meal_logs", uid);
    await AsyncStorage.setItem(cacheKey(uid), JSON.stringify(saved));
  } catch (e) {
    error = describeError(e);
    const text = await AsyncStorage.getItem(cacheKey(uid)).catch(() => null);
    saved = text ? JSON.parse(text) : [];
  }
  const waiting = (await readPending()).filter((c) => c.uid === uid);
  const ids = new Set(waiting.map((c) => c.id));
  return {
    meals: [
      ...saved.filter((m) => !ids.has(m.id)),
      ...waiting.flatMap((c) => (c.meal ? [c.meal] : [])),
    ].sort((a, b) => a.at - b.at),
    error,
  };
}
