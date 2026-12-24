// Uji backend FitSync dari laptop (tanpa HP, tanpa Expo).
// Jalankan: node --env-file=.env scripts/cek-backend.mjs        (data uji dihapus otomatis)
//           node --env-file=.env scripts/cek-backend.mjs --simpan (data uji dibiarkan agar bisa dilihat di Console)
import { initializeApp } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  deleteUser,
  getAuth,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import {
  deleteDoc,
  doc,
  getDoc,
  getFirestore,
  setDoc,
  terminate,
} from "firebase/firestore";

const keep = process.argv.includes("--simpan");
const cfg = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

const HINTS = {
  "auth/operation-not-allowed":
    "Aktifkan Email/Password: Firebase Console > Authentication > Sign-in method.",
  "auth/invalid-api-key": "EXPO_PUBLIC_FIREBASE_API_KEY di .env salah.",
  "auth/api-key-not-valid.-please-pass-a-valid-api-key.":
    "EXPO_PUBLIC_FIREBASE_API_KEY di .env salah.",
  "auth/network-request-failed":
    "Laptop tidak bisa menjangkau Firebase. Periksa internet, VPN, atau firewall.",
  "auth/configuration-not-found":
    "Authentication belum diaktifkan: Console > Authentication > Get started.",
  "permission-denied":
    "Rules belum dipublikasikan (langkah 1B), atau database belum dibuat dengan benar (Standard edition, ID (default)).",
  "not-found":
    "Database (default) tidak ada, atau EXPO_PUBLIC_FIREBASE_PROJECT_ID salah.",
  unavailable: "Firestore tidak terjangkau. Periksa internet dan PROJECT_ID.",
  "failed-precondition":
    "Database Firestore belum dibuat (Console > Firestore Database > Create database).",
  timeout:
    "Tidak ada jawaban. Biasanya database belum dibuat, PROJECT_ID salah, atau koneksi diblokir.",
};

const results = [];
const ok = (m) => {
  console.log(`  [OK]     ${m}`);
  results.push(true);
};
const bad = (m, e) => {
  console.log(`  [GAGAL]  ${m}`);
  console.log(`           kode  : ${e?.code ?? "tidak ada"}`);
  console.log(`           pesan : ${String(e?.message ?? e).slice(0, 160)}`);
  const h = HINTS[e?.code];
  if (h) console.log(`           saran : ${h}`);
  results.push(false);
};
const within = (p, ms, label) =>
  Promise.race([
    p,
    new Promise((_, rej) =>
      setTimeout(
        () =>
          rej({
            code: "timeout",
            message: `${label} tidak merespons dalam ${ms / 1000} detik`,
          }),
        ms,
      ),
    ),
  ]);
const finish = async (db) => {
  const pass = results.filter(Boolean).length;
  console.log(`\nHasil: ${pass} dari ${results.length} pemeriksaan lulus.`);
  console.log(
    pass === results.length
      ? "BACKEND SIAP DIPAKAI."
      : "Masih ada yang perlu diperbaiki. Baca baris [GAGAL] di atas.",
  );
  if (db) await terminate(db).catch(() => {});
  process.exit(pass === results.length ? 0 : 1);
};

console.log("\nPemeriksaan backend FitSync\n");
const missing = Object.entries(cfg)
  .filter(([, v]) => !v)
  .map(([k]) => k);
if (missing.length) {
  console.log(`  [GAGAL]  Variabel .env belum terbaca: ${missing.join(", ")}`);
  console.log(
    "           saran : pastikan berkas .env ada di akar proyek dan dijalankan dengan: node --env-file=.env scripts/cek-backend.mjs",
  );
  process.exit(1);
}
ok(`Konfigurasi .env terbaca (proyek: ${cfg.projectId})`);

const app = initializeApp(cfg);
const auth = getAuth(app);
const db = getFirestore(app);
const email = `cek-${Date.now()}@example.com`;
const password = "Rahasia123";
let uid = "";

try {
  const c = await within(
    createUserWithEmailAndPassword(auth, email, password),
    20000,
    "Registrasi",
  );
  uid = c.user.uid;
  ok(`Registrasi akun berhasil (${email})`);
} catch (e) {
  bad("Registrasi akun", e);
  await finish();
}

try {
  await signOut(auth);
  const c = await within(
    signInWithEmailAndPassword(auth, email, password),
    20000,
    "Login",
  );
  c.user.uid === uid
    ? ok("Keluar lalu login kembali berhasil (uid sama)")
    : bad("Login menghasilkan uid berbeda", { code: "uid-beda" });
} catch (e) {
  bad("Login", e);
}

const profileRef = doc(db, "users", uid);
try {
  await within(
    setDoc(profileRef, {
      uid,
      email,
      fullName: "Pengguna Uji",
      birthPlace: "Medan",
      birthDate: "2006-06-15",
      address: "Jl. Contoh No. 1",
      phone: "0800000000",
      sex: "male",
      heightCm: 170,
      weightKg: 70,
      activity: "moderate",
      goal: "bulking",
      stage: "athletic",
      profileComplete: true,
    }),
    20000,
    "Tulis profil",
  );
  ok("Menulis profil ke Firestore (users/uid) berhasil");
} catch (e) {
  bad("Menulis profil ke Firestore", e);
}

try {
  const snap = await within(getDoc(profileRef), 20000, "Baca profil");
  snap.exists() && snap.data().fullName === "Pengguna Uji"
    ? ok("Membaca profil kembali berhasil, isinya sama")
    : bad("Profil terbaca tetapi isinya tidak sesuai", { code: "isi-beda" });
} catch (e) {
  bad("Membaca profil dari Firestore", e);
}

try {
  await within(
    getDoc(doc(db, "users", "uid-orang-lain")),
    20000,
    "Baca data pengguna lain",
  );
  bad("Aturan keamanan terlalu longgar: data pengguna lain bisa dibaca", {
    code: "rules-longgar",
    message: "Periksa Rules (langkah 1B)",
  });
} catch (e) {
  e?.code === "permission-denied"
    ? ok("Aturan keamanan benar: data pengguna lain DITOLAK")
    : bad("Uji aturan keamanan", e);
}

const logRef = doc(db, "body_logs", `${uid}_2026-01-01`);
try {
  await within(
    setDoc(logRef, { uid, date: "2026-01-01", weightKg: 70 }),
    20000,
    "Tulis catatan berat",
  );
  ok("Menulis catatan berat (body_logs) berhasil");
} catch (e) {
  bad("Menulis catatan berat (body_logs)", e);
}

if (!keep) {
  try {
    await deleteDoc(logRef);
    await deleteDoc(profileRef);
    await deleteUser(auth.currentUser);
    ok("Data uji dibersihkan");
  } catch (e) {
    bad("Membersihkan data uji", e);
  }
} else {
  console.log(
    `\n  Data uji DISIMPAN. Lihat di Console. Akun: ${email} / ${password}  (hapus manual setelah dilihat)`,
  );
}
await finish(db);
