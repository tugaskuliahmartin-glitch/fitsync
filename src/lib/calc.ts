import type { ActivityLevel, Goal, Profile, Sex } from "@/backend/types";
import { ageFrom } from "./date";

/** Faktor aktivitas (makalah, tabel subbab 2.4.3) */
export const ACTIVITY_FACTOR: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  heavy: 1.725,
  extreme: 1.9,
};

/** BMR Mifflin-St Jeor (makalah, subbab 2.4.2), dalam kkal per hari */
export const bmr = (
  sex: Sex,
  weightKg: number,
  heightCm: number,
  age: number,
) => 10 * weightKg + 6.25 * heightCm - 5 * age + (sex === "male" ? 5 : -161);

/** TDEE = BMR x faktor aktivitas (makalah, subbab 2.4.3) */
export const tdee = (bmrValue: number, activity: ActivityLevel) =>
  bmrValue * ACTIVITY_FACTOR[activity];

/** IMT = berat (kg) / tinggi (m) kuadrat, dibulatkan satu desimal */
export const bmi = (weightKg: number, heightCm: number) =>
  Math.round((weightKg / (heightCm / 100) ** 2) * 10) / 10;

/** Kategori IMT ambang Asia-Pasifik (makalah, subbab 2.4.4) */
export function bmiCategory(value: number): string {
  if (value < 18.5) return "Kurus";
  if (value < 23) return "Normal";
  if (value < 25) return "Berat badan lebih";
  return "Obesitas";
}

/** Rentang berat dengan IMT normal untuk tinggi tertentu, dalam kg bulat */
export const normalWeight = (heightCm: number): [min: number, max: number] => {
  const m2 = (heightCm / 100) ** 2;
  return [Math.ceil(18.5 * m2), Math.floor(22.9 * m2)];
};

/** Keputusan desain (makalah 3.3.4 poin 4): surplus 10%, defisit 15% */
export const GOAL_ADJUST: Record<Goal, number> = {
  bulking: 0.1,
  cutting: -0.15,
  maintenance: 0,
};

/** Keputusan desain: target kalori tidak pernah di bawah angka ini */
export const MIN_KCAL: Record<Sex, number> = { male: 1500, female: 1200 };

/** Bagian profil yang dipakai untuk menghitung kebutuhan tubuh */
export type BodyData = Pick<
  Profile,
  "sex" | "birthDate" | "heightCm" | "weightKg" | "activity" | "goal"
>;

/** Target kalori harian dari profil. Hanya di sini dihitung, agar angkanya sama di semua layar. */
export function targetKcal(p: BodyData, today = new Date()): number {
  const base = bmr(p.sex, p.weightKg, p.heightCm, ageFrom(p.birthDate, today));
  // Pengguna yang sudah kurus tidak diberi defisit walau memilih Kurangi lemak
  const underweight = bmi(p.weightKg, p.heightCm) < 18.5;
  const adjust = p.goal === "cutting" && underweight ? 0 : GOAL_ADJUST[p.goal];
  const target = tdee(base, p.activity) * (1 + adjust);
  return Math.round(Math.max(target, MIN_KCAL[p.sex]));
}
