import type {
  ActivitySession,
  BodyLog,
  MealLog,
  WorkoutLog,
} from "@/backend/types";
import { toKey, weekStartKey } from "./date";

/** Target mingguan WHO 2020: minimal 150 menit aktivitas (makalah, subbab 2.2) */
export const WEEKLY_MINUTES = 150;

export type Logs = {
  body: BodyLog[];
  meals: MealLog[];
  workouts: WorkoutLog[];
  sessions: ActivitySession[];
};

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

/** Meringkas catatan mentah menjadi angka yang tampil di Beranda */
export function summarize(logs: Logs, now = new Date()) {
  const today = toKey(now);
  const monday = weekStartKey(now);
  const thisWeek = (x: { date: string }) => x.date >= monday && x.date <= today;
  const sessions = logs.sessions.filter(thisWeek);
  return {
    eatenKcal: Math.round(
      sum(logs.meals.filter((m) => m.date === today).map((m) => m.kcal)),
    ),
    weekWorkouts: logs.workouts.filter(thisWeek).length,
    weekMinutes: Math.round(sum(sessions.map((s) => s.durationSec)) / 60),
    weekKm: sum(sessions.map((s) => s.distanceM)) / 1000,
    // Urut dari yang terlama, paling banyak 10 catatan terakhir
    weights: [...logs.body]
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-10),
  };
}

export type Summary = ReturnType<typeof summarize>;
