// Uji aturan Firestore untuk Beranda, langsung ke Firebase asli, dari laptop.
// Jalankan: node --env-file=.env scripts/cek-rules.mjs   (akun dan data uji dihapus otomatis)
import { initializeApp } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  deleteUser,
  getAuth,
} from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDocsFromServer,
  getFirestore,
  query,
  setDoc,
  where,
} from "firebase/firestore";

const app = initializeApp({
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
});
const auth = getAuth(app);
const db = getFirestore(app);
const COLLECTIONS = [
  "body_logs",
  "workout_logs",
  "meal_logs",
  "activity_sessions",
  "reminders",
];

let failed = 0;
/** expected: "boleh" atau "ditolak" */
async function check(label, expected, work) {
  let result = "boleh";
  try {
    await work();
  } catch (e) {
    result = e?.code === "permission-denied" ? "ditolak" : `galat ${e?.code}`;
  }
  const ok = result === expected;
  if (!ok) failed++;
  console.log(
    `  ${ok ? "[OK]   " : "[GAGAL]"} ${label}: ${result}${ok ? "" : `, seharusnya ${expected}`}`,
  );
}
const list = (name, uid) =>
  getDocsFromServer(query(collection(db, name), where("uid", "==", uid)));

console.log(
  `\nUji aturan Firestore, proyek ${process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID}\n`,
);
let user;
try {
  user = (
    await createUserWithEmailAndPassword(
      auth,
      `cek-rules-${Date.now()}@example.com`,
      "Rahasia123",
    )
  ).user;
} catch (e) {
  console.log(`  [GAGAL] Tidak bisa membuat akun uji: ${e?.code ?? e}`);
  process.exit(1);
}

const uid = user.uid;
const ref = doc(db, "body_logs", `${uid}_2026-01-01`);
await check("Menulis catatan sendiri", "boleh", () =>
  setDoc(ref, { uid, date: "2026-01-01", weightKg: 70 }),
);
for (const name of COLLECTIONS)
  await check(`Membaca daftar ${name} sendiri`, "boleh", () => list(name, uid));
await check("Membaca daftar milik orang lain", "ditolak", () =>
  list("body_logs", "uid-orang-lain"),
);
await check("Membaca seluruh body_logs", "ditolak", () =>
  getDocsFromServer(collection(db, "body_logs")),
);
await check("Menghapus catatan sendiri", "boleh", () => deleteDoc(ref));
await deleteUser(user).catch(() => {});

console.log(
  failed ? `\n${failed} pemeriksaan gagal.` : "\nSEMUA ATURAN BENAR.",
);
process.exit(failed ? 1 : 0);
