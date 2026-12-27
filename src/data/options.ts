import type {
  ActivityLevel,
  Avoid,
  Goal,
  Sex,
  WorkoutPlace,
} from "@/backend/types";

export type Option<T extends string> = {
  value: T;
  label: string;
  hint?: string;
};

export const SEX_OPTIONS: Option<Sex>[] = [
  { value: "male", label: "Laki-laki" },
  { value: "female", label: "Perempuan" },
];

/** Makalah, tabel subbab 2.4.3 */
export const ACTIVITY_OPTIONS: Option<ActivityLevel>[] = [
  { value: "sedentary", label: "Sangat jarang berolahraga" },
  { value: "light", label: "Ringan", hint: "Olahraga 1–3 hari per minggu" },
  { value: "moderate", label: "Sedang", hint: "Olahraga 3–5 hari per minggu" },
  { value: "heavy", label: "Berat", hint: "Olahraga 6–7 hari per minggu" },
  {
    value: "extreme",
    label: "Sangat berat",
    hint: "Latihan intens dan pekerjaan fisik",
  },
];

/** Tiga pencapaian (makalah, batasan masalah nomor 3). Dipakai formulir, Beranda, dan menu Latihan. */
export const GOAL_OPTIONS: Option<Goal>[] = [
  {
    value: "bulking",
    label: "Bentuk otot",
    hint: "Latihan beban, kalori sedikit di atas kebutuhan",
  },
  {
    value: "cutting",
    label: "Kurangi lemak",
    hint: "Latihan beban dan kardio, kalori di bawah kebutuhan",
  },
  {
    value: "maintenance",
    label: "Jaga kebugaran",
    hint: "Latihan seimbang, kalori sesuai kebutuhan",
  },
];

export const PLACE_OPTIONS: Option<WorkoutPlace>[] = [
  { value: "gym", label: "Di gym", hint: "Dumbbell, mesin, dan treadmill" },
  {
    value: "home",
    label: "Di rumah",
    hint: "Tanpa alat, cukup tas ransel berisi buku",
  },
];

/** Bahan yang bisa disembunyikan dari rekomendasi di menu Kalori */
export const AVOID_OPTIONS: Option<Avoid>[] = [
  { value: "egg", label: "Telur" },
  { value: "milk", label: "Susu" },
  { value: "seafood", label: "Ikan dan udang" },
  { value: "meat", label: "Ayam dan daging" },
  { value: "peanut", label: "Kacang tanah" },
  { value: "soy", label: "Kedelai" },
  { value: "wheat", label: "Gandum" },
];
