const AUTH: Record<string, string> = {
  "auth/invalid-credential": "Email atau kata sandi salah.",
  "auth/invalid-email": "Format email tidak valid.",
  "auth/missing-password": "Kata sandi belum diisi.",
  "auth/email-already-in-use": "Email sudah terdaftar. Silakan masuk.",
  "auth/weak-password": "Kata sandi minimal 6 karakter.",
  "auth/user-disabled": "Akun ini dinonaktifkan.",
  "auth/too-many-requests":
    "Terlalu banyak percobaan. Coba lagi beberapa menit lagi.",
  "auth/network-request-failed": "Tidak ada koneksi internet.",
  "auth/operation-not-allowed":
    "Login Email/Password belum diaktifkan di Firebase (Authentication, Sign-in method).",
  "auth/invalid-api-key": "API key Firebase salah. Periksa berkas .env.",
};
const STORE: Record<string, string> = {
  "permission-denied":
    "Akses ditolak oleh aturan keamanan Firestore. Periksa Rules (langkah 1B).",
  "not-found":
    "Database Firestore tidak ditemukan. Periksa ID proyek dan pastikan database (default) sudah dibuat.",
  unavailable:
    "Server Firestore tidak dapat dijangkau. Periksa koneksi internet.",
  unauthenticated: "Sesi login berakhir. Silakan masuk lagi.",
  "failed-precondition": "Konfigurasi Firestore belum lengkap.",
  timeout: "Server tidak menjawab. Periksa koneksi internet, lalu coba lagi.",
};

/** Galat yang pesannya memang ditulis untuk pengguna, ditampilkan apa adanya */
export class UserError extends Error {}

/** Mengubah galat Firebase menjadi pesan bahasa Indonesia, lengkap dengan kode untuk diagnosis */
export function describeError(e: unknown): string {
  if (e instanceof UserError) return e.message;
  const code = (e as { code?: string })?.code ?? "";
  const short = code.replace("firestore/", "");
  const msg = AUTH[code] ?? STORE[short];
  return msg
    ? `${msg} (${code})`
    : `Terjadi kesalahan${code ? ` (${code})` : ""}. Coba lagi.`;
}
