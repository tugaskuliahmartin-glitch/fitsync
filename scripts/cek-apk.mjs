// Memeriksa pengaturan sebelum membuat APK, agar build di server Expo tidak terbuang.
// Jalankan di folder proyek: node scripts/cek-apk.mjs
import { execSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

let problems = 0;
function check(ok, name, fix) {
  console.log(ok ? `OK        ${name}` : `PERBAIKI  ${name}\n          ${fix}`);
  if (!ok) problems++;
}
const read = (path) => {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return null;
  }
};
// Lebar gambar tersimpan pada byte ke-16 berkas PNG
const pngWidth = (path) =>
  existsSync(path) ? readFileSync(path).readUInt32BE(16) : 0;

const expo = read("app.json")?.expo;
check(expo, "app.json terbaca", "Ada koma atau kurung yang salah di app.json.");
const plugins = expo?.plugins ?? [];
const named = (name) =>
  plugins.filter((p) => (Array.isArray(p) ? p[0] : p) === name);
const options = (name) => named(name).find(Array.isArray)?.[1] ?? {};
const permissions = expo?.android?.permissions ?? [];

check(
  ["SCHEDULE_EXACT_ALARM", "USE_EXACT_ALARM"].every((x) =>
    permissions.includes(`android.permission.${x}`),
  ),
  "Izin alarm tepat waktu",
  "Ulangi langkah 3 pada panduan Langkah 6.",
);
check(
  options("expo-build-properties").android?.enableMinifyInReleaseBuilds ===
    false,
  "Pengaturan agar APK tidak tertutup sendiri",
  "Isi expo-build-properties di app.json hilang. Lihat bagian Kalau ada masalah.",
);
check(
  named("expo-image-picker").length === 1 &&
    options("expo-image-picker").cameraPermission === false,
  "Izin foto profil",
  "expo-image-picker harus ada satu kali. Ulangi langkah 3 pada panduan Langkah 8.",
);
const bell = options("expo-notifications").icon;
check(
  !!bell && pngWidth(bell) === 96,
  "Ikon notifikasi",
  "Ulangi langkah 2 dan 3 pada panduan ini.",
);
check(
  pngWidth("assets/images/android-icon-foreground.png") === 1024 &&
    pngWidth("assets/images/splash-icon.png") === 1024,
  "Logo FitSync",
  "Ikon bawaan Expo masih terpasang. Ulangi langkah 2 pada panduan ini.",
);

const packages = read("package.json")?.dependencies ?? {};
for (const name of [
  "expo-build-properties",
  "expo-keep-awake",
  "expo-image-picker",
  "expo-image-manipulator",
])
  check(
    packages[name] && existsSync(`node_modules/${name}/package.json`),
    `Pustaka ${name}`,
    `Jalankan: npx expo install ${name}`,
  );
check(
  !packages["react-native-maps"],
  "react-native-maps sudah dilepas",
  "Jalankan: npm uninstall react-native-maps",
);

// Hanya nama kuncinya yang diperiksa. Isinya tidak pernah ditampilkan.
const env = existsSync(".env") ? readFileSync(".env", "utf8") : "";
const missing = [
  "API_KEY",
  "AUTH_DOMAIN",
  "PROJECT_ID",
  "STORAGE_BUCKET",
  "MESSAGING_SENDER_ID",
  "APP_ID",
].filter((k) => !new RegExp(`^EXPO_PUBLIC_FIREBASE_${k}=\\s*\\S`, "m").test(env));
check(
  missing.length === 0,
  "Kunci Firebase di .env",
  `Belum terisi: ${missing.join(", ")}`,
);
let ignored = false;
try {
  execSync("git check-ignore -q .env", { stdio: "ignore" });
  ignored = true;
} catch {
  // git memberi kode gagal bila .env tidak diabaikan, dan itu yang diharapkan
}
check(
  !ignored || existsSync(".easignore"),
  ".env ikut terkirim ke server build",
  "Hapus baris .env dari .gitignore.",
);
check(
  read("eas.json")?.build?.preview?.distribution === "internal",
  "Profil preview di eas.json",
  "Ulangi langkah 17 pada panduan Langkah 5.",
);

console.log(
  problems === 0
    ? "\nSemua siap. APK boleh dibuat."
    : `\n${problems} hal perlu diperbaiki sebelum membuat APK.`,
);
process.exitCode = problems === 0 ? 0 : 1;
