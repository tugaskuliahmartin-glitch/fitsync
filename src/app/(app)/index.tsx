import { describeError } from "@/backend/errors";
import { getLogs } from "@/backend/logs";
import { sendMeals } from "@/backend/meals";
import type { Goal } from "@/backend/types";
import {
  Body,
  Button,
  Card,
  Heading,
  Notice,
  Progress,
  Screen,
} from "@/components/ui";
import { WeightCard } from "@/components/weight-card";
import { Colors, Radius, Spacing } from "@/constants/theme";
import { useAuth } from "@/context/auth-context";
import { targetKcal } from "@/lib/calc";
import { longDate } from "@/lib/date";
import { num } from "@/lib/format";
import { summarize, Summary, WEEKLY_MINUTES } from "@/lib/summary";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

const GOAL_TEXT: Record<Goal, string> = {
  bulking: "Target: bentuk otot",
  cutting: "Target: kurangi lemak",
  maintenance: "Target: jaga kebugaran",
};

/** Beranda: ringkasan hari ini, minggu ini, dan grafik berat badan */
export default function Beranda() {
  const { profile, reload } = useAuth();
  const router = useRouter();
  const [summary, setSummary] = useState<Summary | null>(null);
  const [error, setError] = useState("");
  const uid = profile?.uid;

  const load = useCallback(async () => {
    if (!uid) return;
    setError("");
    try {
      await sendMeals(uid); // makanan yang dicatat tanpa internet dikirim dulu
      setSummary(summarize(await getLogs(uid)));
    } catch (e) {
      setError(describeError(e));
    }
  }, [uid]);

  // Dibaca ulang setiap kali Beranda dibuka, agar catatan dari menu lain langsung terlihat
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  if (!profile) return null;
  const target = targetKcal(profile);

  return (
    <Screen tab>
      <View>
        <Heading>Halo, {profile.fullName.split(" ")[0]}</Heading>
        <Body muted>{longDate(new Date())}</Body>
      </View>

      {error ? (
        <>
          <Notice>{error}</Notice>
          <Button title="Coba lagi" onPress={load} />
        </>
      ) : null}

      {!summary && !error ? (
        <ActivityIndicator size="large" color={Colors.primary} />
      ) : null}

      {summary ? (
        <>
          <Calories
            eaten={summary.eatenKcal}
            target={target}
            goal={GOAL_TEXT[profile.goal]}
          />
          <Button
            title="Pilih makanan hari ini"
            onPress={() => router.navigate("/kalori")}
          />
          <Week summary={summary} />
          <WeightCard
            uid={profile.uid}
            weights={summary.weights}
            onSaved={async () => {
              await reload(); // target kalori mengikuti berat yang baru
              await load();
            }}
          />
        </>
      ) : null}
    </Screen>
  );
}

function Calories({
  eaten,
  target,
  goal,
}: {
  eaten: number;
  target: number;
  goal: string;
}) {
  const left = target - eaten;
  return (
    <View style={s.hero}>
      <Text style={s.heroText}>
        {left >= 0 ? "Sisa kalori hari ini" : "Melebihi target hari ini"}
      </Text>
      <Text style={s.heroNumber}>
        {num(Math.abs(left))} <Text style={s.heroUnit}>kkal</Text>
      </Text>
      <Progress
        value={eaten}
        max={target}
        color={Colors.accent}
        track="rgba(255,255,255,0.25)"
      />
      <Text style={s.heroText}>
        {num(eaten)} dari {num(target)} kkal sudah dimakan
      </Text>
      <Text style={s.heroText}>{goal}</Text>
    </View>
  );
}

function Week({ summary }: { summary: Summary }) {
  return (
    <Card>
      <Heading>Minggu ini</Heading>
      <Body>
        Lari dan jalan: {summary.weekMinutes} dari {WEEKLY_MINUTES} menit
      </Body>
      <Progress value={summary.weekMinutes} max={WEEKLY_MINUTES} />
      <View style={s.stats}>
        <Stat
          value={summary.weekKm.toFixed(1).replace(".", ",")}
          label="km ditempuh"
        />
        <Stat value={String(summary.weekWorkouts)} label="latihan selesai" />
      </View>
    </Card>
  );
}

const Stat = ({ value, label }: { value: string; label: string }) => (
  <View style={s.stat}>
    <Text style={s.statValue}>{value}</Text>
    <Body muted>{label}</Body>
  </View>
);

const s = StyleSheet.create({
  hero: {
    backgroundColor: Colors.primaryDark,
    borderRadius: Radius,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  heroText: { color: Colors.onPrimary, fontSize: 15 },
  heroNumber: { color: Colors.onPrimary, fontSize: 48, fontWeight: "800" },
  heroUnit: { fontSize: 20, fontWeight: "600" },
  stats: { flexDirection: "row", gap: Spacing.sm, marginTop: Spacing.xs },
  stat: {
    flex: 1,
    backgroundColor: Colors.accentSoft,
    borderRadius: 12,
    padding: 12,
  },
  statValue: { color: Colors.primaryDark, fontSize: 26, fontWeight: "800" },
});
