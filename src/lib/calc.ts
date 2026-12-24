import type { ActivityLevel, Sex } from "@/backend/types";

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
