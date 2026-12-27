/** Semua tanggal disimpan sebagai teks YYYY-MM-DD menurut waktu lokal HP (bukan UTC). */
const pad = (n: number) => String(n).padStart(2, "0");

export const toKey = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const todayKey = () => toKey(new Date());

const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const MONTHS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

/** Contoh: Jumat, 25 Desember 2026 */
export const longDate = (d: Date) =>
  `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;

/** 2006-06-15 menjadi 15 Juni 2006 */
export function dateText(key: string): string {
  const [y, m, d] = key.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/** 2026-12-25 menjadi 25/12, untuk label grafik */
export const shortDate = (key: string) => `${key.slice(8)}/${key.slice(5, 7)}`;

/** Tanggal hari Senin pada minggu yang sama. Dipakai untuk ringkasan mingguan. */
export function weekStartKey(d: Date): string {
  const sinceMonday = (d.getDay() + 6) % 7;
  return toKey(
    new Date(d.getFullYear(), d.getMonth(), d.getDate() - sinceMonday),
  );
}

/** Menggeser tanggal: addDays("2026-12-31", 1) menjadi 2027-01-01 */
export function addDays(key: string, days: number): string {
  const [y, m, d] = key.split("-").map(Number);
  return toKey(new Date(y, m - 1, d + days));
}

/** 2026-12-25 menjadi Date pada tengah malam waktu HP */
export function fromKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/** Merapikan ketikan pengguna: 15062006 menjadi 15-06-2006 */
export function maskDate(text: string): string {
  const d = text.replace(/\D/g, "").slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}-${d.slice(2)}`;
  return `${d.slice(0, 2)}-${d.slice(2, 4)}-${d.slice(4)}`;
}

/** 15-06-2006 menjadi 2006-06-15. Hasilnya null bila tanggal tidak ada di kalender, misalnya 31-02-2006. */
export function toIsoDate(text: string): string | null {
  const m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(text);
  if (!m) return null;
  const iso = `${m[3]}-${m[2]}-${m[1]}`;
  const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
  return toKey(d) === iso ? iso : null;
}

/** 2006-06-15 menjadi 15-06-2006, untuk ditampilkan di formulir */
export const fromIsoDate = (iso: string) => iso.split("-").reverse().join("-");

/** Usia dalam tahun penuh pada tanggal `today` */
export function ageFrom(iso: string, today = new Date()): number {
  const [y, m, d] = iso.split("-").map(Number);
  const hadBirthday =
    today.getMonth() + 1 > m ||
    (today.getMonth() + 1 === m && today.getDate() >= d);
  return today.getFullYear() - y - (hadBirthday ? 0 : 1);
}
