export type Sex = "male" | "female";
export type ActivityLevel =
  | "sedentary"
  | "light"
  | "moderate"
  | "heavy"
  | "extreme";
export type Goal = "bulking" | "cutting" | "maintenance";
export type StageId = "lean" | "athletic" | "muscular" | "bodybuilder";

/** Data diri dan kebutuhan tubuh, disimpan di Firestore: users/{uid} */
export type Profile = {
  uid: string;
  email: string;
  fullName: string;
  birthPlace: string;
  birthDate: string; // YYYY-MM-DD
  address: string;
  phone: string;
  sex: Sex;
  heightCm: number;
  weightKg: number;
  activity: ActivityLevel;
  goal: Goal;
  stage: StageId;
  profileComplete: boolean; // true setelah formulir pertama disimpan
};

/**
 * Catatan harian. Semuanya punya uid (pemilik) dan date (YYYY-MM-DD).
 * Baru kolom yang dibaca Beranda; kolom lain ditambah saat menunya dibuat.
 */
export type BodyLog = { uid: string; date: string; weightKg: number };
export type MealLog = { uid: string; date: string; kcal: number };
export type WorkoutLog = { uid: string; date: string };
export type ActivitySession = {
  uid: string;
  date: string;
  durationSec: number;
  distanceM: number;
};

/** Satu sesi lari atau jalan yang disimpan di koleksi activity_sessions */
export type RunSession = ActivitySession & {
  id: string;
  type: "run" | "walk";
  startedAt: number; // milidetik
  steps: number;
  stepsEstimated: boolean;
  speedKmh: number; // rata-rata
  kcal: number;
  route: number[]; // lat, lng, lat, lng, ...
};
