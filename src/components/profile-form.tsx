import { describeError } from "@/backend/errors";
import { EstimateCard } from "@/components/estimate-card";
import { Button, Card, Choice, Field, Heading, Notice } from "@/components/ui";
import { ACTIVITY_OPTIONS, GOAL_OPTIONS, SEX_OPTIONS } from "@/data/options";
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

/** Formulir data diri. Dipakai pengguna baru (data-diri.tsx) dan layar Edit profil (edit-profil.tsx). */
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
        <Choice
          label="Jenis kelamin"
          options={SEX_OPTIONS}
          value={input.sex}
          onChange={(v) => set("sex", v)}
          error={errors.sex}
          row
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
          label="Kota tinggal"
          value={input.city}
          onChangeText={(t) => set("city", t)}
          error={errors.city}
          autoCapitalize="words"
          placeholder="Contoh: Medan"
          maxLength={60}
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
        <Heading>Target</Heading>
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
        <Choice
          label="Yang ingin dicapai"
          options={GOAL_OPTIONS}
          value={input.goal}
          onChange={(v) => set("goal", v)}
          error={errors.goal}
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

/** Perkiraan kebutuhan, muncul begitu data yang dibutuhkan sudah lengkap */
function Estimate({ input }: { input: ProfileInput }) {
  const { sex, activity, goal } = input;
  const birthDate = toIsoDate(input.birthDate);
  const heightCm = parseHeight(input.heightCm);
  const weightKg = parseWeight(input.weightKg);
  if (!birthDate || !heightCm || !weightKg || !sex || !activity || !goal)
    return null;
  const age = ageFrom(birthDate);
  if (age < MIN_AGE || age > 100) return null;
  return (
    <EstimateCard
      body={{ sex, birthDate, heightCm, weightKg, activity, goal }}
    />
  );
}
