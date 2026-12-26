import type { RunSession } from "@/backend/types";
import { addDays } from "./date";

export type Metric = "distance" | "steps" | "speed";
export type Totals = {
  count: number;
  distanceM: number;
  steps: number;
  durationSec: number;
};

/** Menjumlahkan beberapa sesi, misalnya semua lari dalam satu hari */
export const total = (runs: RunSession[]): Totals =>
  runs.reduce(
    (t, r) => ({
      count: t.count + 1,
      distanceM: t.distanceM + r.distanceM,
      steps: t.steps + r.steps,
      durationSec: t.durationSec + r.durationSec,
    }),
    { count: 0, distanceM: 0, steps: 0, durationSec: 0 },
  );

/** Kecepatan harian = seluruh jarak dibagi seluruh waktu, bukan rata-rata dari rata-rata */
export function metricValue(t: Totals, metric: Metric): number {
  if (metric === "distance") return t.distanceM / 1000;
  if (metric === "steps") return t.steps;
  return t.durationSec > 0 ? (t.distanceM / t.durationSec) * 3.6 : 0;
}

/** Tujuh hari mulai Senin, masing-masing dengan totalnya */
export const weekTotals = (runs: RunSession[], monday: string) =>
  Array.from({ length: 7 }, (_, i) => {
    const date = addDays(monday, i);
    return { date, totals: total(runs.filter((r) => r.date === date)) };
  });

export const inWeek = (runs: RunSession[], monday: string) =>
  runs.filter((r) => r.date >= monday && r.date <= addDays(monday, 6));

/** Rekor pribadi. Sesi di bawah 1 km tidak ikut rekor kecepatan agar adil. */
export const records = (runs: RunSession[]) => ({
  farthestM: Math.max(0, ...runs.map((r) => r.distanceM)),
  fastestKmh: Math.max(
    0,
    ...runs.filter((r) => r.distanceM >= 1000).map((r) => r.speedKmh),
  ),
  mostSteps: Math.max(0, ...runs.map((r) => r.steps)),
});
