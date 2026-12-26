import { todayKey } from "@/lib/date";
import type { Logs } from "@/lib/summary";
import {
  collection,
  doc,
  getDocsFromServer,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from "firebase/firestore";
import { db } from "./firebase";
import { withTimeout } from "./profile";

/**
 * Membaca semua catatan milik satu pengguna dari satu koleksi.
 * Sengaja getDocsFromServer: tanpa internet, getDocs mengembalikan daftar kosong
 * tanpa galat, sehingga Beranda akan menampilkan angka 0 yang salah.
 */
export async function readMine<T>(name: string, uid: string): Promise<T[]> {
  const q = query(collection(db, name), where("uid", "==", uid));
  const snap = await withTimeout(getDocsFromServer(q));
  return snap.docs.map((d) => d.data() as T);
}

export async function getLogs(uid: string): Promise<Logs> {
  const [body, meals, workouts, sessions] = await Promise.all([
    readMine<Logs["body"][number]>("body_logs", uid),
    readMine<Logs["meals"][number]>("meal_logs", uid),
    readMine<Logs["workouts"][number]>("workout_logs", uid),
    readMine<Logs["sessions"][number]>("activity_sessions", uid),
  ]);
  return { body, meals, workouts, sessions };
}

/** Mencatat berat hari ini dan memperbarui profil, agar target kalori ikut menyesuaikan */
export async function saveWeight(uid: string, weightKg: number) {
  const date = todayKey();
  const batch = writeBatch(db);
  batch.set(doc(db, "body_logs", `${uid}_${date}`), { uid, date, weightKg });
  batch.set(
    doc(db, "users", uid),
    { weightKg, updatedAt: serverTimestamp() },
    { merge: true },
  );
  await withTimeout(batch.commit());
}
