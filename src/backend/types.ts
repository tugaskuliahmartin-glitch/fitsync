export type Sex = "male" | "female";
export type ActivityLevel =
  | "sedentary"
  | "light"
  | "moderate"
  | "heavy"
  | "extreme";
export type Goal = "bulking" | "cutting" | "maintenance";
export type WorkoutPlace = "gym" | "home";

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
  profileComplete: boolean; // true setelah formulir pertama disimpan
  /** Pilihan di menu Latihan. Kosong bila belum pernah dipilih. */
  workout?: { place: WorkoutPlace; startDate: string };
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

/** Rasa berat setelah latihan. Menentukan beban minggu depan naik atau tetap. */
export type Effort = "easy" | "right" | "hard";
export type DayKind = "strength" | "cardio" | "light" | "rest";

/** Satu hari latihan yang sudah selesai, disimpan di koleksi workout_logs */
export type WorkoutSession = WorkoutLog & {
  id: string; // uid_tanggal
  kind: DayKind;
  goal: Goal;
  place: WorkoutPlace;
  level: number;
  effort: Effort;
  finishedAt: number; // milidetik
  exercises: { id: string; sets: number; amount: number; kg: number }[];
};

/** Pengingat latihan, disimpan di koleksi reminders */
export type Reminder = {
  uid: string;
  kind: "workout";
  active: boolean;
  mode: "times" | "interval"; // jam tertentu, atau setiap beberapa jam
  days: number[]; // 0 Minggu sampai 6 Sabtu
  times: string[]; // "06:30", untuk mode times
  everyHours: number; // untuk mode interval
  from: string;
  to: string;
};
