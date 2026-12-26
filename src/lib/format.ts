/** Angka gaya Indonesia: koma untuk desimal, titik untuk ribuan */
export function num(value: number, digits = 0): string {
  const [whole, decimal] = value.toFixed(digits).split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return decimal ? `${grouped},${decimal}` : grouped;
}

const pad = (n: number) => String(n).padStart(2, "0");

/** 3725 detik menjadi 1:02:05, 65 detik menjadi 01:05 */
export function clock(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

/** Jam mulai sesi, misalnya 06.15 */
export function timeOfDay(ms: number): string {
  const d = new Date(ms);
  return `${pad(d.getHours())}.${pad(d.getMinutes())}`;
}

/** Pace: waktu untuk menempuh 1 km, misalnya 7:30 */
export function pace(distanceM: number, durationSec: number): string {
  if (distanceM < 50) return "-";
  const sec = Math.round(durationSec / (distanceM / 1000));
  return `${Math.floor(sec / 60)}:${pad(sec % 60)}`;
}
