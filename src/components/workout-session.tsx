import type { Effort } from "@/backend/types";
import { ExerciseMotion } from "@/components/exercise-motion";
import {
  Body,
  Button,
  Card,
  Choice,
  Field,
  Heading,
  Notice,
  Progress,
} from "@/components/ui";
import { Colors, Radius, Spacing } from "@/constants/theme";
import { ExerciseId, exerciseOf } from "@/data/exercises";
import type { Option } from "@/data/options";
import { clock, num } from "@/lib/format";
import { parseNumber } from "@/lib/profile-input";
import { Target, targetText } from "@/lib/workout";
import { useKeepAwake } from "expo-keep-awake";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  BackHandler,
  Pressable,
  StyleSheet,
  Text,
  Vibration,
  View,
} from "react-native";

const EFFORTS: Option<Effort>[] = [
  { value: "easy", label: "Ringan", hint: "Masih sanggup jauh lebih banyak" },
  {
    value: "right",
    label: "Pas",
    hint: "Masih sanggup 2 sampai 3 repetisi lagi",
  },
  {
    value: "hard",
    label: "Terlalu berat",
    hint: "Beban minggu depan tidak dinaikkan",
  },
];

/** Penghitung mundur berdasarkan jam HP, jadi tetap tepat walau layar sempat mati */
type Timer = { kind: "rest" | "work"; endsAt: number; total: number };

/** Sesi latihan terpandu: animasi, target set, penghitung waktu, dan istirahat */
export function WorkoutSession({
  targets,
  start,
  setsDone,
  kgOf,
  runMinutes,
  onSet,
  onKg,
  onFinish,
  onExit,
}: {
  targets: Target[];
  start: number;
  setsDone: (t: Target) => number;
  kgOf: (t: Target) => number;
  runMinutes: number;
  onSet: (id: ExerciseId) => void;
  onKg: (id: ExerciseId, kg: number) => void;
  onFinish: (effort: Effort) => Promise<void>;
  onExit: () => void;
}) {
  useKeepAwake(); // layar tidak mati sendiri selama latihan
  const router = useRouter();
  const [index, setIndex] = useState(start);
  const [timer, setTimer] = useState<Timer | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [effort, setEffort] = useState<Effort | null>(null);
  const [busy, setBusy] = useState(false);
  const [rating, setRating] = useState(false);

  // Tombol kembali HP menutup sesi, bukan menutup aplikasi
  useEffect(() => {
    const back = BackHandler.addEventListener("hardwareBackPress", () => {
      onExit();
      return true;
    });
    return () => back.remove();
  }, [onExit]);

  const target = targets[index];
  const ex = exerciseOf(target.id);
  const done = setsDone(target);
  const complete = done >= target.sets;
  const allDone = targets.every((t) => setsDone(t) >= t.sets);

  function finishSet() {
    onSet(target.id);
    const more = done + 1 < target.sets;
    setNow(Date.now());
    setTimer(
      more
        ? {
            kind: "rest",
            endsAt: Date.now() + target.restSec * 1000,
            total: target.restSec,
          }
        : null,
    );
  }

  useEffect(() => {
    if (!timer) return;
    const tick = setInterval(() => {
      if (Date.now() < timer.endsAt) return setNow(Date.now());
      clearInterval(tick);
      Vibration.vibrate([0, 400, 200, 400]);
      if (timer.kind === "work") finishSet();
      else setTimer(null);
    }, 250);
    return () => clearInterval(tick);
  });

  function go(to: number) {
    setTimer(null);
    setIndex(to);
  }

  if (rating)
    return (
      <>
        <Heading>Semua gerakan selesai!</Heading>
        <Card>
          <Choice
            label="Bagaimana rasanya latihan hari ini?"
            options={EFFORTS}
            value={effort}
            onChange={setEffort}
          />
        </Card>
        <Button
          title="Simpan latihan"
          busy={busy}
          disabled={!effort}
          onPress={async () => {
            if (!effort) return;
            setBusy(true);
            await onFinish(effort);
          }}
        />
        <Button
          title="Kembali"
          variant="outline"
          onPress={() => setRating(false)}
        />
      </>
    );

  const left = timer ? Math.max(0, Math.ceil((timer.endsAt - now) / 1000)) : 0;

  return (
    <>
      <View style={s.top}>
        <Text style={s.step}>
          Gerakan {index + 1} dari {targets.length}
        </Text>
        <Pressable onPress={onExit} accessibilityRole="button" style={s.close}>
          <Text style={s.closeText}>Tutup</Text>
        </Pressable>
      </View>
      <Heading>{ex.name}</Heading>

      <ExerciseMotion key={ex.motion} id={ex.motion} />

      <View style={s.panel}>
        <Text style={s.target}>
          {targetText({ ...target, kg: kgOf(target) })}
        </Text>
        {timer ? (
          <>
            <Text style={s.panelText}>
              {timer.kind === "rest" ? "Istirahat dulu" : "Lakukan sekarang"}
            </Text>
            <Text style={s.count}>{clock(left)}</Text>
            <Progress
              value={timer.total - left}
              max={timer.total}
              color={Colors.accent}
              track="rgba(255,255,255,0.25)"
            />
          </>
        ) : (
          <Text style={s.panelText}>
            {ex.measure === "run"
              ? `Sudah ${num(runMinutes)} dari ${target.amount} menit hari ini`
              : complete
                ? "Semua set selesai"
                : `Set ${done + 1} dari ${target.sets}`}
          </Text>
        )}
      </View>

      {timer?.kind === "rest" ? (
        <Button title="Lewati istirahat" onPress={() => setTimer(null)} />
      ) : timer ? (
        <Button
          title="Hentikan waktu"
          variant="outline"
          onPress={() => setTimer(null)}
        />
      ) : complete ? (
        index + 1 < targets.length && !allDone ? (
          <Button
            title="Gerakan berikutnya"
            onPress={() => {
              const next = targets.findIndex(
                (t, i) => i > index && setsDone(t) < t.sets,
              );
              go(
                next >= 0
                  ? next
                  : targets.findIndex((t) => setsDone(t) < t.sets),
              );
            }}
          />
        ) : allDone ? (
          <Button title="Selesaikan latihan" onPress={() => setRating(true)} />
        ) : (
          <Button
            title="Ke gerakan yang belum selesai"
            onPress={() => go(targets.findIndex((t) => setsDone(t) < t.sets))}
          />
        )
      ) : ex.measure === "run" ? (
        <Button
          title="Buka menu Lari"
          onPress={() => router.navigate("/lari")}
        />
      ) : ex.measure === "time" ? (
        <Button
          title="Mulai waktu"
          onPress={() => {
            setNow(Date.now());
            setTimer({
              kind: "work",
              endsAt: Date.now() + target.amount * 1000,
              total: target.amount,
            });
          }}
        />
      ) : (
        <Button title="Set ini selesai" onPress={finishSet} />
      )}

      {ex.load ? (
        <LoadField
          key={`berat-${target.id}`}
          note={ex.load.note}
          first={target.firstTime}
          kg={kgOf(target)}
          onChange={(kg) => onKg(target.id, kg)}
        />
      ) : null}

      <Card>
        <Heading>Cara melakukan</Heading>
        {ex.steps.map((text, i) => (
          <Body key={text}>
            {i + 1}. {text}
          </Body>
        ))}
        <Body muted>Kesalahan umum: {ex.mistake}</Body>
        <Body muted>Otot yang bekerja: {ex.muscles}</Body>
        <Body muted>Alat: {ex.tool}</Body>
      </Card>

      <Notice tone="info">
        Berhenti bila terasa nyeri tajam, pusing, atau sesak napas.
      </Notice>
      {index > 0 ? (
        <Button
          title="Gerakan sebelumnya"
          variant="outline"
          onPress={() => go(index - 1)}
        />
      ) : null}
      {!complete && index + 1 < targets.length ? (
        <Button
          title="Lewati dulu"
          variant="outline"
          onPress={() => go(index + 1)}
        />
      ) : null}
    </>
  );
}

/** Berat yang benar-benar dipakai. Menjadi dasar kenaikan minggu berikutnya. */
function LoadField({
  note,
  first,
  kg,
  onChange,
}: {
  note: string;
  first: boolean;
  kg: number;
  onChange: (kg: number) => void;
}) {
  const [text, setText] = useState(String(kg).replace(".", ","));
  const value = parseNumber(text);
  const valid = value !== null && value > 0 && value <= 300;
  return (
    <Card>
      {first ? (
        <Body>
          Pertama kali? Pilih berat yang masih menyisakan 2 sampai 3 repetisi.
          Lebih baik terlalu ringan daripada terlalu berat.
        </Body>
      ) : null}
      <Field
        label={`Berat yang kamu pakai (${note})`}
        value={text}
        onChangeText={(t) => {
          setText(t);
          const n = parseNumber(t);
          if (n !== null && n > 0 && n <= 300) onChange(n);
        }}
        error={valid ? undefined : "Isi antara 0,5 dan 300 kg."}
        keyboardType="decimal-pad"
        suffix="kg"
        maxLength={5}
      />
    </Card>
  );
}

const s = StyleSheet.create({
  top: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  step: { color: Colors.muted, fontSize: 15, fontWeight: "600" },
  close: { minHeight: 44, justifyContent: "center", paddingLeft: 16 },
  closeText: { color: Colors.primaryDark, fontSize: 15, fontWeight: "700" },
  panel: {
    backgroundColor: Colors.primaryDark,
    borderRadius: Radius,
    padding: Spacing.md,
    gap: 6,
  },
  target: { color: Colors.onPrimary, fontSize: 20, fontWeight: "800" },
  panelText: { color: Colors.onPrimary, fontSize: 15 },
  count: {
    color: Colors.onPrimary,
    fontSize: 52,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
});
