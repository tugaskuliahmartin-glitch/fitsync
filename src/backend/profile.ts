import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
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

export async function saveProfile(data: Omit<Profile, "profileComplete">) {
  const ref = doc(db, "users", data.uid);
  const exists = (await getDoc(ref)).exists();
  await setDoc(
    ref,
    {
      ...data,
      profileComplete: true,
      updatedAt: serverTimestamp(),
      ...(exists ? {} : { createdAt: serverTimestamp() }),
    },
    { merge: true },
  );
}
