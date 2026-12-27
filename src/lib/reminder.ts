import type { Reminder } from "@/backend/types";

const pad = (n: number) => String(n).padStart(2, "0");

/** Merapikan ketikan jam: 0630 menjadi 06:30 */
export function maskTime(text: string): string {
  const d = text.replace(/\D/g, "").slice(0, 4);
  return d.length <= 2 ? d : `${d.slice(0, 2)}:${d.slice(2)}`;
}

/** "06:30" menjadi 390 menit sejak tengah malam. Jam yang tidak ada menjadi null. */
export function toMinutes(text: string): number | null {
  const m = /^(\d{2}):(\d{2})$/.exec(text);
  if (!m) return null;
  const [h, min] = [Number(m[1]), Number(m[2])];
  return h < 24 && min < 60 ? h * 60 + min : null;
}

const toText = (min: number) => `${pad(Math.floor(min / 60))}:${pad(min % 60)}`;

export const emptyReminder = (uid: string): Reminder => ({
  uid,
  kind: "workout",
  active: false,
  mode: "times",
  days: [0, 1, 2, 3, 4, 5, 6],
  times: ["06:30"],
  everyHours: 3,
  from: "08:00",
  to: "20:00",
});

/** Semua jam pengingat dalam satu hari, urut dan tanpa ganda */
export function timesOf(r: Reminder): string[] {
  if (r.mode === "times") return [...new Set(r.times)].sort();
  const from = toMinutes(r.from);
  const to = toMinutes(r.to);
  if (from === null || to === null || to < from || r.everyHours < 1) return [];
  const list: string[] = [];
  for (let t = from; t <= to; t += r.everyHours * 60) list.push(toText(t));
  return list;
}

/** Pesan kesalahan, atau kosong bila pengaturan sudah benar */
export function checkReminder(r: Reminder): string {
  if (r.days.length === 0) return "Pilih minimal satu hari.";
  if (r.mode === "times")
    return r.times.length === 0 ? "Tambahkan minimal satu jam." : "";
  const from = toMinutes(r.from);
  const to = toMinutes(r.to);
  if (from === null || to === null)
    return "Isi jam dengan benar, contoh 08:00.";
  return to < from ? "Jam selesai harus setelah jam mulai." : "";
}

/** Waktu pengingat berikutnya setelah `now` */
export function nextReminder(r: Reminder, now = new Date()): Date | null {
  const times = timesOf(r);
  for (let i = 0; i <= 7; i++) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    if (!r.days.includes(day.getDay())) continue;
    for (const t of times) {
      const min = toMinutes(t) ?? 0;
      const at = new Date(day);
      at.setHours(Math.floor(min / 60), min % 60);
      if (at > now) return at;
    }
  }
  return null;
}
