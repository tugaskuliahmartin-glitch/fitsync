import type { DayKind, WorkoutSession } from "@/backend/types";
import { MotionThumb } from "@/components/exercise-motion";
import { Body, Button, Card, Heading, Progress } from "@/components/ui";
import { Colors, Radius, Spacing } from "@/constants/theme";
import { exerciseOf } from "@/data/exercises";
import { minutesOf, NEEDED, targetText, TodayPlan } from "@/lib/workout";
import { Pressable, StyleSheet, Text, View } from "react-native";

const DAY_NAMES = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const KIND: Record<DayKind, string> = {
  strength: "Kuat",
  cardio: "Kardio",
  light: "Ringan",
  rest: "Libur",
};

/** Target hari ini: ringkasan, deretan tujuh hari, dan daftar gerakan */
export function WorkoutToday({
  plan,
  week,
  logs,
  today,
  label,
  done,
  finished,
  strengthDone,
  onStart,
}: {
  plan: TodayPlan;
  week: { date: string; kind: DayKind }[];
  logs: WorkoutSession[];
  today: string;
  label: string; // pencapaian dan tempat
  done: boolean[]; // status tiap gerakan
  finished: boolean;
  strengthDone: number;
  onStart: (index: number) => void;
}) {
  const count = done.filter(Boolean).length;
  const total = plan.targets.length;
  const next = done.findIndex((d) => !d);

  return (
    <>
      <View style={s.hero}>
        <Text style={s.heroText}>
          Minggu {plan.week}, hari ke-{plan.day + 1}
        </Text>
        <Text style={s.heroTitle}>{plan.title}</Text>
        <Text style={s.heroText}>{label}</Text>
        {total > 0 ? (
          <>
            <Progress
              value={finished ? total : count}
              max={total}
              color={Colors.accent}
              track="rgba(255,255,255,0.25)"
            />
            <Text style={s.heroText}>
              {finished
                ? "Target hari ini tercapai"
                : `${count} dari ${total} gerakan selesai, sekitar ${minutesOf(plan.targets)} menit`}
            </Text>
          </>
        ) : (
          <Text style={s.heroText}>
            Otot tumbuh dan pulih saat istirahat. Hari ini tidak ada target.
          </Text>
        )}
      </View>

      <View style={s.week}>
        {week.map((d) => {
          const ok = logs.some((l) => l.date === d.date);
          const now = d.date === today;
          const [y, m, day] = d.date.split("-").map(Number);
          return (
            <View
              key={d.date}
              style={[s.day, now && s.dayNow, ok && s.dayDone]}
              accessibilityLabel={`${DAY_NAMES[new Date(y, m - 1, day).getDay()]} ${day}, ${KIND[d.kind]}${ok ? ", selesai" : ""}`}
            >
              <Text style={s.dayName}>
                {DAY_NAMES[new Date(y, m - 1, day).getDay()]}
              </Text>
              <Text style={s.dayNumber}>{ok ? "✓" : day}</Text>
              <Text style={s.dayKind} numberOfLines={1}>
                {KIND[d.kind]}
              </Text>
            </View>
          );
        })}
      </View>

      {total > 0 && !finished ? (
        <Button
          title={count > 0 ? "Lanjutkan latihan" : "Mulai latihan"}
          onPress={() => onStart(Math.max(0, next))}
        />
      ) : null}

      {total > 0 ? (
        <Card>
          <Heading>Target hari ini</Heading>
          {plan.targets.map((t, i) => {
            const ex = exerciseOf(t.id);
            const ok = finished || done[i];
            return (
              <Pressable
                key={t.id}
                onPress={() => onStart(i)}
                disabled={finished}
                accessibilityRole="button"
                style={s.row}
              >
                <MotionThumb id={ex.motion} />
                <View style={{ flex: 1 }}>
                  <Text style={s.name}>{ex.name}</Text>
                  <Body muted>{targetText(t)}</Body>
                  <Text style={[s.status, ok && { color: Colors.primaryDark }]}>
                    {ok ? "✓ Selesai" : "Belum"}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </Card>
      ) : null}

      <Card>
        <Heading>Kenaikan beban</Heading>
        <Body>
          Level {plan.level}. Latihan kekuatan minggu ini: {strengthDone} dari
          minimal {NEEDED}.
        </Body>
        <Progress value={strengthDone} max={NEEDED} />
        <Body muted>
          {strengthDone >= NEEDED
            ? "Bagus! Minggu depan target naik sedikit, kecuali latihan terakhirmu terasa terlalu berat."
            : "Selesaikan minimal 2 latihan kekuatan minggu ini agar target minggu depan naik sedikit."}
        </Body>
      </Card>
    </>
  );
}

const s = StyleSheet.create({
  hero: {
    backgroundColor: Colors.primaryDark,
    borderRadius: Radius,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  heroText: { color: Colors.onPrimary, fontSize: 15 },
  heroTitle: { color: Colors.onPrimary, fontSize: 32, fontWeight: "800" },
  week: { flexDirection: "row", gap: 4 },
  day: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  dayNow: { borderColor: Colors.primaryDark, borderWidth: 2 },
  dayDone: { backgroundColor: Colors.accentSoft },
  dayName: { color: Colors.muted, fontSize: 12 },
  dayNumber: { color: Colors.text, fontSize: 17, fontWeight: "800" },
  dayKind: { color: Colors.primaryDark, fontSize: 11 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.sm,
  },
  name: { color: Colors.text, fontSize: 16, fontWeight: "700" },
  status: { color: Colors.muted, fontSize: 14, fontWeight: "600" },
});
