import type {
  ActivityLevel,
  Goal,
  Profile,
  Sex,
  StageId,
} from "@/backend/types";
import { ageFrom, fromIsoDate, toIsoDate } from "./date";

/** Isi formulir apa adanya: angka dan tanggal masih berupa teks, pilihan boleh belum dipilih */
export type ProfileInput = {
  fullName: string;
  birthPlace: string;
  birthDate: string; // DD-MM-YYYY
  address: string;
  phone: string;
  sex: Sex | null;
  heightCm: string;
  weightKg: string;
  activity: ActivityLevel | null;
  goal: Goal | null;
  stage: StageId | null;
};

export type ProfileData = Omit<Profile, "uid" | "email" | "profileComplete">;
export type ProfileErrors = Partial<Record<keyof ProfileInput, string>>;

export const MIN_AGE = 18; // makalah, batasan masalah nomor 2

export const emptyInput: ProfileInput = {
  fullName: "",
  birthPlace: "",
  birthDate: "",
  address: "",
  phone: "",
  sex: null,
  heightCm: "",
  weightKg: "",
  activity: null,
  goal: null,
  stage: null,
};

/** Mengisi formulir dari profil tersimpan. Dipakai lagi di menu Profil untuk mengubah data. */
export const toInput = (p: Profile): ProfileInput => ({
  fullName: p.fullName,
  birthPlace: p.birthPlace,
  birthDate: fromIsoDate(p.birthDate),
  address: p.address,
  phone: p.phone,
  sex: p.sex,
  heightCm: String(p.heightCm).replace(".", ","),
  weightKg: String(p.weightKg).replace(".", ","),
  activity: p.activity,
  goal: p.goal,
  stage: p.stage,
});

/** Menerima 65, 65.5, dan 65,5. Selain itu null. */
export function parseNumber(text: string): number | null {
  const t = text.trim().replace(",", ".");
  return /^\d+(\.\d+)?$/.test(t) ? Number(t) : null;
}

export const parseHeight = (text: string) => inRange(text, 100, 250);
export const parseWeight = (text: string) => inRange(text, 25, 300);

function inRange(text: string, min: number, max: number): number | null {
  const n = parseNumber(text);
  return n !== null && n >= min && n <= max ? n : null;
}

/** Memeriksa seluruh isian. `data` hanya terisi bila tidak ada satu pun kesalahan. */
export function validateProfile(
  input: ProfileInput,
  today = new Date(),
): { errors: ProfileErrors; data: ProfileData | null } {
  const errors: ProfileErrors = {};
  const { sex, activity, goal, stage } = input;
  const fullName = input.fullName.trim().replace(/\s+/g, " ");
  const birthPlace = input.birthPlace.trim();
  const address = input.address.trim();
  const phone = input.phone.replace(/[\s-]/g, "");
  const birthDate = toIsoDate(input.birthDate);
  const heightCm = parseHeight(input.heightCm);
  const weightKg = parseWeight(input.weightKg);

  if (fullName.length < 2) errors.fullName = "Nama lengkap wajib diisi.";
  if (!birthPlace) errors.birthPlace = "Tempat lahir wajib diisi.";
  if (!birthDate) {
    errors.birthDate = "Isi tanggal yang benar, contoh 15-06-2006.";
  } else {
    const age = ageFrom(birthDate, today);
    if (age < 0 || age > 100) errors.birthDate = "Periksa lagi tahun lahirmu.";
    else if (age < MIN_AGE)
      errors.birthDate = `FitSync hanya untuk pengguna berusia ${MIN_AGE} tahun ke atas.`;
  }
  if (!address) errors.address = "Alamat wajib diisi.";
  // Nomor telepon boleh kosong, tetapi bila diisi harus masuk akal
  if (phone && !/^\+?\d{9,15}$/.test(phone))
    errors.phone = "Nomor telepon terdiri dari 9 sampai 15 angka.";
  if (!sex) errors.sex = "Pilih jenis kelamin.";
  if (heightCm === null) errors.heightCm = "Isi antara 100 dan 250 cm.";
  if (weightKg === null) errors.weightKg = "Isi antara 25 dan 300 kg.";
  if (!activity) errors.activity = "Pilih tingkat aktivitas.";
  if (!goal) errors.goal = "Pilih target.";
  if (!stage) errors.stage = "Pilih tahap bentuk tubuh.";

  if (
    Object.keys(errors).length > 0 ||
    !birthDate ||
    heightCm === null ||
    weightKg === null ||
    !sex ||
    !activity ||
    !goal ||
    !stage
  )
    return { errors, data: null };

  return {
    errors,
    data: {
      fullName,
      birthPlace,
      birthDate,
      address,
      phone,
      sex,
      heightCm,
      weightKg,
      activity,
      goal,
      stage,
    },
  };
}
