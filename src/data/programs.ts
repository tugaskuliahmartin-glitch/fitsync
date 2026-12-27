import type { DayKind, Goal, WorkoutPlace } from "@/backend/types";
import type { ExerciseId } from "./exercises";

export type DayPlan = { kind: DayKind; title: string; exercises: ExerciseId[] };

const strength = (title: string, ...exercises: ExerciseId[]): DayPlan => ({
  kind: "strength",
  title,
  exercises,
});
const cardio = (id: ExerciseId): DayPlan => ({
  kind: "cardio",
  title: "Kardio",
  exercises: [id],
});
const LIGHT: DayPlan = {
  kind: "light",
  title: "Peregangan",
  exercises: ["hamstring", "hipStretch", "child"],
};
const REST: DayPlan = { kind: "rest", title: "Istirahat", exercises: [] };

/**
 * Program satu minggu untuk pemula, dimulai dari hari pertama pengguna memilih program.
 * Latihan kekuatan 2 sampai 3 hari per minggu dan tidak pernah berurutan (ACSM 2009, untuk pemula).
 */
export const PROGRAMS: Record<Goal, Record<WorkoutPlace, DayPlan[]>> = {
  bulking: {
    gym: [
      strength("Kekuatan A", "goblet", "bench", "cableRow", "plank"),
      LIGHT,
      strength("Kekuatan B", "rdl", "shoulderPress", "latPulldown", "curl"),
      LIGHT,
      strength("Kekuatan C", "legPress", "bench", "cableRow", "curl"),
      LIGHT,
      REST,
    ],
    home: [
      strength("Kekuatan A", "squat", "pushup", "bagRow", "plank"),
      LIGHT,
      strength("Kekuatan B", "lunge", "pushup", "bridge", "superman"),
      LIGHT,
      strength("Kekuatan C", "squat", "bagRow", "bridge", "pushup"),
      LIGHT,
      REST,
    ],
  },
  cutting: {
    gym: [
      strength("Pembakar A", "goblet", "bench", "cableRow", "treadmillShort"),
      cardio("treadmill"),
      strength(
        "Pembakar B",
        "rdl",
        "latPulldown",
        "shoulderPress",
        "treadmillShort",
      ),
      LIGHT,
      strength("Pembakar C", "legPress", "cableRow", "plank", "treadmillShort"),
      cardio("treadmill"),
      REST,
    ],
    home: [
      strength("Pembakar A", "squat", "pushup", "march", "climber"),
      cardio("run"),
      strength("Pembakar B", "lunge", "bagRow", "march", "plank"),
      LIGHT,
      strength("Pembakar C", "bridge", "squat", "climber", "march"),
      cardio("run"),
      REST,
    ],
  },
  maintenance: {
    gym: [
      strength("Seluruh badan A", "legPress", "bench", "cableRow", "plank"),
      cardio("treadmill"),
      LIGHT,
      strength(
        "Seluruh badan B",
        "goblet",
        "latPulldown",
        "shoulderPress",
        "plank",
      ),
      cardio("treadmill"),
      LIGHT,
      REST,
    ],
    home: [
      strength("Seluruh badan A", "squat", "pushup", "superman", "plank"),
      cardio("run"),
      LIGHT,
      strength("Seluruh badan B", "lunge", "bagRow", "bridge", "plank"),
      cardio("run"),
      LIGHT,
      REST,
    ],
  },
};
