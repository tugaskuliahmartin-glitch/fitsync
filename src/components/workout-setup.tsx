import { describeError } from "@/backend/errors";
import type { Goal, WorkoutPlace } from "@/backend/types";
import { Body, Button, Card, Choice, Heading, Notice } from "@/components/ui";
import { GOAL_OPTIONS, PLACE_OPTIONS } from "@/data/options";
import { useState } from "react";

/** Memilih pencapaian dan tempat latihan. Muncul pertama kali, dan saat pengguna ingin mengubahnya. */
export function WorkoutSetup({
  goal: firstGoal,
  place: firstPlace,
  onSave,
  onCancel,
}: {
  goal: Goal;
  place: WorkoutPlace | null;
  onSave: (goal: Goal, place: WorkoutPlace) => Promise<void>;
  onCancel?: () => void;
}) {
  const [goal, setGoal] = useState<Goal>(firstGoal);
  const [place, setPlace] = useState<WorkoutPlace | null>(firstPlace);
  const [missing, setMissing] = useState("");
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);

  async function save() {
    if (!place) return setMissing("Pilih tempat latihan dulu.");
    setBusy(true);
    setFailure("");
    try {
      await onSave(goal, place);
    } catch (e) {
      setFailure(describeError(e));
      setBusy(false);
    }
  }

  return (
    <>
      <Card>
        <Heading>Apa yang ingin kamu capai?</Heading>
        <Choice
          label="Pencapaian"
          options={GOAL_OPTIONS}
          value={goal}
          onChange={setGoal}
        />
        <Body muted>Pilihan ini juga mengubah target kalori di Beranda.</Body>
      </Card>
      <Card>
        <Heading>Kamu akan latihan di mana?</Heading>
        <Choice
          label="Tempat latihan"
          options={PLACE_OPTIONS}
          value={place}
          onChange={(p) => {
            setPlace(p);
            setMissing("");
          }}
          error={missing}
        />
        <Body muted>Bisa diubah kapan saja. Gerakannya akan menyesuaikan.</Body>
      </Card>
      <Notice tone="info">
        Program ini untuk pemula yang sehat. Bila kamu punya penyakit jantung,
        cedera, sering pusing, atau sedang hamil, tanyakan dulu ke dokter.
      </Notice>
      {failure ? <Notice>{failure}</Notice> : null}
      <Button title="Simpan dan lihat latihan" onPress={save} busy={busy} />
      {onCancel ? (
        <Button
          title="Batal"
          variant="outline"
          onPress={onCancel}
          disabled={busy}
        />
      ) : null}
    </>
  );
}
