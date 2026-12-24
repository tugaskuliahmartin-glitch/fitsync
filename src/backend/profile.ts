import { todayKey } from "@/lib/date";
import { doc, getDoc, serverTimestamp, writeBatch } from "firebase/firestore";
import { db } from "./firebase";
import type { Profile } from "./types";

/**
 * null  = pengguna belum pernah mengisi formulir (dokumen tidak ada)
 * throw = gagal membaca (jaringan atau aturan). JANGAN ditelan menjadi null,
 *         agar pengguna lama tidak salah diarahkan ke formulir dan menimpa datanya.
 */
export async function getProfile(uid: string): Promise<Profile | null> {
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? (snap.data() as Profile) : null;
}

export const isProfileComplete = (p: Profile | null): p is Profile =>
  !!p && p.profileComplete === true;

/** Tanpa internet, Firestore menunggu tanpa batas dan tidak memberi galat. Batas waktu ini yang memunculkan pesan. */
export function withTimeout<T>(work: Promise<T>, ms = 15000): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const limit = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject({ code: "timeout" }), ms);
  });
  return Promise.race([work, limit]).finally(() => clearTimeout(timer));
}

/**
 * Menyimpan profil. Bila berat badan baru atau berubah, sekaligus mencatatnya di body_logs
 * (bahan grafik berat di Beranda). Keduanya tersimpan bersama atau gagal bersama.
 * ID body_logs tetap (uid_tanggal), jadi menyimpan dua kali di hari yang sama tidak menggandakan data.
 */
export async function saveProfile(data: Omit<Profile, "profileComplete">) {
  const ref = doc(db, "users", data.uid);
  const old = await withTimeout(getDoc(ref));
  const batch = writeBatch(db);
  batch.set(
    ref,
    {
      ...data,
      profileComplete: true,
      updatedAt: serverTimestamp(),
      ...(old.exists() ? {} : { createdAt: serverTimestamp() }),
    },
    { merge: true },
  );
  if (!old.exists() || old.data().weightKg !== data.weightKg) {
    const date = todayKey();
    batch.set(doc(db, "body_logs", `${data.uid}_${date}`), {
      uid: data.uid,
      date,
      weightKg: data.weightKg,
    });
  }
  await withTimeout(batch.commit());
}
