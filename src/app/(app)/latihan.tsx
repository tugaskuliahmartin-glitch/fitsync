import { getRuns } from "@/backend/runs";
import type { Effort, WorkoutSession as Session } from "@/backend/types";
import {
  getWorkouts,
  keepProgress,
  keepWorkout,
  Progress,
  readProgress,
  saveWorkoutSetup,
} from "@/backend/workouts";
import { ReminderCard } from "@/components/reminder-card";
import { Button, Heading, Notice, Screen } from "@/components/ui";
import { WorkoutSession } from "@/components/workout-session";
import { WorkoutSetup } from "@/components/workout-setup";
import { WorkoutToday } from "@/components/workout-today";
import { Colors } from "@/constants/theme";
import { useAuth } from "@/context/auth-context";
import { ExerciseId, exerciseOf } from "@/data/exercises";
import { GOAL_OPTIONS, PLACE_OPTIONS } from "@/data/options";
import { todayKey } from "@/lib/date";
import { doneThisWeek, planFor, Target, weekPlan } from "@/lib/workout";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator } from "react-native";

type Data = {
  today: string;
  logs: Session[];
  progress: Progress;
  runMinutes: number; // menit lari dan jalan hari ini, dari menu Lari
};

/** Menu Latihan: memilih program, target harian, sesi terpandu, dan pengingat */
export default function Latihan() {
  const { profile, reload } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [session, setSession] = useState<number | null>(null);
  const uid = profile?.uid;

  const load = useCallback(async () => {
    if (!uid) return;
    const today = todayKey();
    const [workouts, progress, runs] = await Promise.all([
      getWorkouts(uid),
      readProgress(uid, today),
      getRuns(uid),
    ]);
    const seconds = runs.runs
      .filter((r) => r.date === today)
      .reduce((sum, r) => sum + r.durationSec, 0);
    setError(workouts.error);
    setData({
      today,
      logs: workouts.logs,
      progress,
      runMinutes: Math.floor(seconds / 60),
    });
  }, [uid]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );
  const closeSession = useCallback(() => setSession(null), []);

  if (!profile) return null;
  const { goal, workout } = profile;

  if (!workout || editing)
    return (
      <Screen tab>
        <Heading>Latihan</Heading>
        <WorkoutSetup
          goal={goal}
          place={workout?.place ?? null}
          onSave={async (nextGoal, place) => {
            await saveWorkoutSetup(profile.uid, nextGoal, {
              place,
              // Mengganti pilihan tidak mengulang program dari minggu pertama
              startDate: workout?.startDate ?? todayKey(),
            });
            await reload();
            setEditing(false);
          }}
          onCancel={workout ? () => setEditing(false) : undefined}
        />
      </Screen>
    );

  if (!data)
    return (
      <Screen tab>
        <Heading>Latihan</Heading>
        <ActivityIndicator size="large" color={Colors.primary} />
      </Screen>
    );

  const { today, logs, progress, runMinutes } = data;
  const finished = logs.some((l) => l.date === today);
  // Target hari ini dihitung dari riwayat sebelum hari ini, agar tidak berubah setelah disimpan
  const plan = planFor(
    goal,
    workout.place,
    workout.startDate,
    today,
    logs.filter((l) => l.date < today),
  );

  const setsDone = (t: Target) =>
    exerciseOf(t.id).measure === "run"
      ? runMinutes >= t.amount
        ? t.sets
        : 0
      : (progress.sets[t.id] ?? 0);
  const kgOf = (t: Target) => progress.kg[t.id] ?? t.kg;

  function remember(change: (p: Progress) => Progress) {
    setData((old) => {
      if (!old) return old;
      const next = change(old.progress);
      keepProgress(next).catch(() => {});
      return { ...old, progress: next };
    });
  }

  async function finish(effort: Effort) {
    if (!profile || !workout) return;
    const done: Session = {
      id: `${profile.uid}_${today}`,
      uid: profile.uid,
      date: today,
      kind: plan.kind,
      goal,
      place: workout.place,
      level: plan.level,
      effort,
      finishedAt: Date.now(),
      exercises: plan.targets.map((t) => ({
        id: t.id,
        sets: setsDone(t),
        amount: t.amount,
        kg: kgOf(t),
      })),
    };
    await keepWorkout(done); // aman di HP dulu
    setData((old) => (old ? { ...old, logs: [done, ...old.logs] } : old));
    setSession(null);
    load(); // mengirim ke server di belakang layar
  }

  if (session !== null && !finished)
    return (
      <Screen tab key="sesi">
        <WorkoutSession
          targets={plan.targets}
          start={session}
          setsDone={setsDone}
          kgOf={kgOf}
          runMinutes={runMinutes}
          onSet={(id: ExerciseId) =>
            remember((p) => ({
              ...p,
              sets: { ...p.sets, [id]: (p.sets[id] ?? 0) + 1 },
            }))
          }
          onKg={(id, kg) =>
            remember((p) => ({ ...p, kg: { ...p.kg, [id]: kg } }))
          }
          onFinish={finish}
          onExit={closeSession}
        />
      </Screen>
    );

  const goalLabel = GOAL_OPTIONS.find((o) => o.value === goal)?.label;
  const placeLabel = PLACE_OPTIONS.find(
    (o) => o.value === workout.place,
  )?.label.toLowerCase();

  return (
    <Screen tab key="daftar">
      <Heading>Latihan</Heading>
      <WorkoutToday
        plan={plan}
        week={weekPlan(goal, workout.place, workout.startDate, today)}
        logs={logs}
        today={today}
        label={`${goalLabel}, ${placeLabel}`}
        done={plan.targets.map((t) => setsDone(t) >= t.sets)}
        finished={finished}
        strengthDone={doneThisWeek(logs, workout.startDate, today)}
        onStart={setSession}
      />
      {finished ? (
        <Button
          title="Lihat makanan setelah latihan"
          onPress={() => router.navigate("/kalori")}
        />
      ) : null}
      <ReminderCard uid={profile.uid} />
      <Button
        title="Ubah pencapaian atau tempat"
        variant="outline"
        onPress={() => setEditing(true)}
      />
      {error ? (
        <Notice tone="info">
          Riwayat dibaca dari HP karena server belum terjangkau. Latihanmu tetap
          tersimpan dan dikirim saat internet tersambung.
        </Notice>
      ) : null}
    </Screen>
  );
}
