import { describeError } from "@/backend/errors";
import {
  Body,
  Button,
  Card,
  Choice,
  Field,
  Heading,
  Notice,
} from "@/components/ui";
import {
  ACTIVITY_OPTIONS,
  GOAL_OPTIONS,
  SEX_OPTIONS,
  STAGE_OPTIONS,
} from "@/data/options";
import { bmi, bmiCategory, bmr, tdee } from "@/lib/calc";
import { ageFrom, maskDate, toIsoDate } from "@/lib/date";
import {
  emptyInput,
  MIN_AGE,
  parseHeight,
  parseWeight,
  ProfileData,
  ProfileErrors,
  ProfileInput,
  validateProfile,
} from "@/lib/profile-input";
import { useState } from "react";

/** Formulir data diri. Dipakai pengguna baru (data-diri.tsx) dan nanti di menu Profil untuk mengubah data. */
export function ProfileForm({
  initial = emptyInput,
  submitTitle,
  onSubmit,
}: {
  initial?: ProfileInput;
  submitTitle: string;
  onSubmit: (data: ProfileData) => Promise<void>;
}) {
  const [input, setInput] = useState<ProfileInput>(initial);
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);

  /** Mengubah satu isian dan menghapus tanda salahnya */
  function set<K extends keyof ProfileInput>(key: K, value: ProfileInput[K]) {
    setInput((old) => ({ ...old, [key]: value }));
    setErrors((old) => ({ ...old, [key]: undefined }));
  }

  async function submit() {
    setFailure("");
    const result = validateProfile(input);
    setErrors(result.errors);
    if (!result.data) return;
    setBusy(true);
    try {
      await onSubmit(result.data);
    } catch (e) {
      setFailure(describeError(e));
    } finally {
      setBusy(false);
    }
  }

  const wrong = Object.values(errors).filter(Boolean).length;

  return (
    <>
      <Card>
        <Heading>Data diri</Heading>
        <Field
          label="Nama lengkap"
          value={input.fullName}
          onChangeText={(t) => set("fullName", t)}
          error={errors.fullName}
          autoCapitalize="words"
          autoComplete="name"
          maxLength={80}
        />
        <Field
          label="Tempat lahir"
          value={input.birthPlace}
          onChangeText={(t) => set("birthPlace", t)}
          error={errors.birthPlace}
          autoCapitalize="words"
          placeholder="Contoh: Medan"
          maxLength={60}
        />
        <Field
          label="Tanggal lahir (tanggal-bulan-tahun)"
          value={input.birthDate}
          onChangeText={(t) => set("birthDate", maskDate(t))}
          error={errors.birthDate}
          keyboardType="number-pad"
          placeholder="Contoh: 15-06-2006"
        />
        <Field
          label="Alamat"
          value={input.address}
          onChangeText={(t) => set("address", t)}
          error={errors.address}
          autoCapitalize="sentences"
          multiline
          maxLength={200}
        />
        <Field
          label="Nomor telepon (boleh dikosongkan)"
          value={input.phone}
          onChangeText={(t) => set("phone", t)}
          error={errors.phone}
          keyboardType="phone-pad"
          autoComplete="tel"
          placeholder="Contoh: 081234567890"
          maxLength={20}
        />
      </Card>

      <Card>
        <Heading>Kebutuhan tubuh</Heading>
        <Choice
          label="Jenis kelamin"
          options={SEX_OPTIONS}
          value={input.sex}
          onChange={(v) => set("sex", v)}
          error={errors.sex}
          row
        />
        <Field
          label="Tinggi badan"
          value={input.heightCm}
          onChangeText={(t) => set("heightCm", t)}
          error={errors.heightCm}
          keyboardType="decimal-pad"
          placeholder="Contoh: 170"
          suffix="cm"
          maxLength={5}
        />
        <Field
          label="Berat badan"
          value={input.weightKg}
          onChangeText={(t) => set("weightKg", t)}
          error={errors.weightKg}
          keyboardType="decimal-pad"
          placeholder="Contoh: 65,5"
          suffix="kg"
          maxLength={5}
        />
        <Choice
          label="Tingkat aktivitas"
          options={ACTIVITY_OPTIONS}
          value={input.activity}
          onChange={(v) => set("activity", v)}
          error={errors.activity}
        />
      </Card>

      <Card>
        <Heading>Target</Heading>
        <Choice
          label="Yang ingin dicapai"
          options={GOAL_OPTIONS}
          value={input.goal}
          onChange={(v) => set("goal", v)}
          error={errors.goal}
        />
        <Choice
          label="Tahap bentuk tubuh"
          options={STAGE_OPTIONS}
          value={input.stage}
          onChange={(v) => set("stage", v)}
          error={errors.stage}
        />
      </Card>

      <Estimate input={input} />

      {wrong > 0 ? (
        <Notice>
          Ada {wrong} isian yang perlu diperbaiki. Lihat tulisan merah di atas.
        </Notice>
      ) : null}
      {failure ? <Notice>{failure}</Notice> : null}
      <Button title={submitTitle} onPress={submit} busy={busy} />
    </>
  );
}

/** Ringkasan perhitungan, muncul begitu data yang dibutuhkan sudah lengkap */
function Estimate({ input }: { input: ProfileInput }) {
  const birthDate = toIsoDate(input.birthDate);
  const height = parseHeight(input.heightCm);
  const weight = parseWeight(input.weightKg);
  if (!birthDate || !height || !weight || !input.sex || !input.activity)
    return null;
  const age = ageFrom(birthDate);
  if (age < MIN_AGE || age > 100) return null;

  const imt = bmi(weight, height);
  const base = bmr(input.sex, weight, height, age);
  const total = tdee(base, input.activity);
  return (
    <Card>
      <Heading>Perkiraan kebutuhanmu</Heading>
      <Body>
        IMT: {imt.toFixed(1).replace(".", ",")} ({bmiCategory(imt)})
      </Body>
      <Body>Energi saat istirahat (BMR): {Math.round(base)} kkal per hari</Body>
      <Body>Kebutuhan harian (TDEE): {Math.round(total)} kkal per hari</Body>
      <Body muted>
        Angka ini perkiraan, bukan pengganti konsultasi dengan ahli gizi atau
        dokter.
      </Body>
      {imt < 18.5 && input.goal === "cutting" ? (
        <Notice>
          Berat badanmu di bawah normal, jadi target Kurangi lemak tidak
          disarankan. Pilih target lain atau tanyakan dulu ke dokter.
        </Notice>
      ) : null}
    </Card>
  );
}
