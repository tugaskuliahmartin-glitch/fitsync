import AsyncStorage from "@react-native-async-storage/async-storage";
import { doc, setDoc } from "firebase/firestore";
import { describeError } from "./errors";
import { db } from "./firebase";
import { readMine } from "./logs";
import { withTimeout } from "./profile";
import type { RunSession } from "./types";

/**
 * Menyimpan sesi lari dalam dua tahap: ke HP dulu, baru ke Firestore.
 * Tanpa internet sesi menunggu di HP dan dikirim saat menu Lari dibuka lagi.
 */
const KEY = "fitsync.runs.pending";

async function readPending(): Promise<RunSession[]> {
  const text = await AsyncStorage.getItem(KEY);
  return text ? JSON.parse(text) : [];
}
const writePending = (list: RunSession[]) =>
  AsyncStorage.setItem(KEY, JSON.stringify(list));

let queue: Promise<unknown> = Promise.resolve();
/** Perubahan daftar dijalankan satu per satu agar tidak ada sesi yang hilang */
function inOrder<T>(work: () => Promise<T>): Promise<T> {
  const result = queue.then(work, work);
  queue = result.catch(() => {});
  return result;
}

/** Selesai begitu sesi aman di HP */
export const keepRun = (session: RunSession) =>
  inOrder(async () => {
    const rest = (await readPending()).filter((r) => r.id !== session.id);
    await writePending([...rest, session]);
  });

/** Mengirim sesi yang menunggu. ID tetap, jadi mengirim ulang tidak menggandakan data. */
const sendPending = (uid: string) =>
  inOrder(async () => {
    for (const r of (await readPending()).filter((x) => x.uid === uid)) {
      await withTimeout(setDoc(doc(db, "activity_sessions", r.id), r));
      await writePending((await readPending()).filter((x) => x.id !== r.id));
    }
  });

export type RunItem = RunSession & { pending: boolean };

/** Riwayat lari dari yang terbaru. Bila internet putus, sesi yang masih di HP tetap tampil. */
export async function getRuns(
  uid: string,
): Promise<{ runs: RunItem[]; complete: boolean; error: string }> {
  let error = "";
  let saved: RunSession[] = [];
  let complete = false;
  try {
    await sendPending(uid);
  } catch (e) {
    error = describeError(e);
  }
  try {
    saved = await readMine<RunSession>("activity_sessions", uid);
    complete = true;
  } catch (e) {
    error = describeError(e);
  }
  const waiting = (await readPending()).filter((r) => r.uid === uid);
  const ids = new Set(waiting.map((r) => r.id));
  const runs = [
    ...waiting.map((r) => ({ ...r, pending: true })),
    ...saved
      .filter((r) => !ids.has(r.id))
      .map((r) => ({ ...r, pending: false })),
  ].sort((a, b) => b.startedAt - a.startedAt);
  return { runs, complete, error };
}
