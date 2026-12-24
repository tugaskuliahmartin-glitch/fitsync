import type { ActivityLevel, Goal, Sex, StageId } from "@/backend/types";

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

/** Makalah, batasan masalah nomor 3 */
export const GOAL_OPTIONS: Option<Goal>[] = [
  { value: "bulking", label: "Tambah otot", hint: "Kalori di atas kebutuhan" },
  {
    value: "cutting",
    label: "Kurangi lemak",
    hint: "Kalori di bawah kebutuhan",
  },
  {
    value: "maintenance",
    label: "Pertahankan berat",
    hint: "Kalori seimbang",
  },
];

/** Makalah, subbab 2.3 */
export const STAGE_OPTIONS: Option<StageId>[] = [
  { value: "lean", label: "Pemula", hint: "Mulai di sini bila baru berlatih" },
  { value: "athletic", label: "Atletis" },
  { value: "muscular", label: "Berotot" },
  {
    value: "bodybuilder",
    label: "Binaragawan",
    hint: "Perlu latihan bertahun-tahun",
  },
];
