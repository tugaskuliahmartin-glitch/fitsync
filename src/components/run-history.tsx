import type { RunItem } from "@/backend/runs";
import { RouteSketch } from "@/components/route-sketch";
import { Body, Card, Heading } from "@/components/ui";
import { Colors, Spacing } from "@/constants/theme";
import {
  addDays,
  fromKey,
  longDate,
  shortDate,
  todayKey,
  weekStartKey,
} from "@/lib/date";
import { clock, num, pace, timeOfDay } from "@/lib/format";
import {
  inWeek,
  Metric,
  metricValue,
  records,
  total,
  weekTotals,
} from "@/lib/run-stats";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

const METRICS: Record<Metric, { label: string; unit: string; digits: number }> =
  {
    distance: { label: "Jarak", unit: "km", digits: 1 },
    steps: { label: "Langkah", unit: "langkah", digits: 0 },
    speed: { label: "Kecepatan", unit: "km/jam", digits: 1 },
  };
const DAY_NAMES = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const BAR_AREA = 120;

/** Grafik mingguan dan riwayat per tanggal. Ketuk batang untuk melihat lari pada hari itu. */
export function RunHistory({ runs }: { runs: RunItem[] }) {
  const today = todayKey();
  const thisWeek = weekStartKey(new Date());
  const [metric, setMetric] = useState<Metric>("distance");
  const [monday, setMonday] = useState(thisWeek);
  const [date, setDate] = useState(today);

  function moveWeek(days: number) {
    const next = addDays(monday, days);
    setMonday(next);
    // Buka hari terakhir yang ada larinya, agar daftar di bawah tidak kosong
    const last = inWeek(runs, next).sort((a, b) =>
      b.date.localeCompare(a.date),
    )[0];
    setDate(last?.date ?? (next === thisWeek ? today : next));
  }

  const { unit, digits } = METRICS[metric];
  const days = weekTotals(runs, monday).map((d) => ({
    date: d.date,
    value: metricValue(d.totals, metric),
  }));
  const max = Math.max(...days.map((d) => d.value));
  const week = metricValue(total(inWeek(runs, monday)), metric);
  const before = metricValue(total(inWeek(runs, addDays(monday, -7))), metric);
  const best = records(runs);

  return (
    <>
      <Card>
        <Heading>Perkembangan</Heading>
        <View style={s.tabs}>
          {(Object.keys(METRICS) as Metric[]).map((m) => (
            <Pressable
              key={m}
              onPress={() => setMetric(m)}
              accessibilityRole="button"
              accessibilityState={{ selected: m === metric }}
              style={[s.tab, m === metric && s.tabOn]}
            >
              <Text style={[s.tabText, m === metric && s.tabTextOn]}>
                {METRICS[m].label}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={s.weekRow}>
          <Arrow
            text="‹"
            label="Minggu sebelumnya"
            onPress={() => moveWeek(-7)}
          />
          <Text style={s.weekText}>
            {shortDate(monday)} sampai {shortDate(addDays(monday, 6))}
          </Text>
          <Arrow
            text="›"
            label="Minggu berikutnya"
            disabled={monday >= thisWeek}
            onPress={() => moveWeek(7)}
          />
        </View>

        <View style={s.bars}>
          {days.map((d, i) => {
            const on = d.date === date;
            return (
              <Pressable
                key={d.date}
                onPress={() => setDate(d.date)}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`${longDate(fromKey(d.date))}, ${num(d.value, digits)} ${unit}`}
                style={s.barColumn}
              >
                <View style={s.barArea}>
                  {d.value > 0 ? (
                    <Text style={s.barValue} numberOfLines={1}>
                      {short(d.value, metric)}
                    </Text>
                  ) : null}
                  <View
                    style={{
                      height:
                        d.value > 0
                          ? Math.max(6, (d.value / max) * (BAR_AREA - 20))
                          : 2,
                      borderRadius: 5,
                      backgroundColor:
                        d.value === 0
                          ? Colors.border
                          : on
                            ? Colors.primaryDark
                            : Colors.accent,
                    }}
                  />
                </View>
                <Text style={[s.day, on && s.dayOn]}>{DAY_NAMES[i]}</Text>
                <Text style={[s.day, on && s.dayOn]}>
                  {Number(d.date.slice(8))}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Body>
          {metric === "speed" ? "Rata-rata" : "Total"} sepekan:{" "}
          {num(week, digits)} {unit}
        </Body>
        <Body muted>{compare(week, before, unit, digits)}</Body>
      </Card>

      <DayRuns date={date} runs={runs.filter((r) => r.date === date)} />

      {runs.length > 0 ? (
        <Card>
          <Heading>Rekor pribadi</Heading>
          <Body>Terjauh: {num(best.farthestM / 1000, 2)} km</Body>
          <Body>Langkah terbanyak: {num(best.mostSteps)}</Body>
          <Body>
            Tercepat:{" "}
            {best.fastestKmh > 0
              ? `${num(best.fastestKmh, 1)} km/jam`
              : "belum ada sesi 1 km"}
          </Body>
        </Card>
      ) : null}
    </>
  );
}

/** Label batang dibuat pendek: 12.340 langkah menjadi 12,3rb */
const short = (value: number, metric: Metric) =>
  metric === "steps"
    ? value >= 1000
      ? `${num(value / 1000, 1)}rb`
      : num(value)
    : num(value, 1);

function compare(now: number, before: number, unit: string, digits: number) {
  if (before === 0) return "Minggu sebelumnya belum ada catatan.";
  const diff = Number((now - before).toFixed(digits));
  if (diff === 0) return "Sama dengan minggu sebelumnya.";
  return `${diff > 0 ? "Naik" : "Turun"} ${num(Math.abs(diff), digits)} ${unit} dari minggu sebelumnya.`;
}

function DayRuns({ date, runs }: { date: string; runs: RunItem[] }) {
  const t = total(runs);
  return (
    <Card>
      <Heading>{longDate(fromKey(date))}</Heading>
      {runs.length === 0 ? (
        <Body muted>Tidak ada lari pada tanggal ini.</Body>
      ) : (
        <Body muted>
          {runs.length} sesi, total {num(t.distanceM / 1000, 2)} km dan{" "}
          {num(t.steps)} langkah
        </Body>
      )}
      {runs.map((r) => (
        <RunRow key={r.id} run={r} />
      ))}
    </Card>
  );
}

function RunRow({ run }: { run: RunItem }) {
  const [open, setOpen] = useState(false);
  return (
    <View style={s.row}>
      <Pressable
        onPress={() => setOpen(!open)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
      >
        <View style={s.rowTop}>
          <Text style={s.rowTitle}>
            {run.type === "run" ? "Lari" : "Jalan"} pukul{" "}
            {timeOfDay(run.startedAt)}
          </Text>
          <Text style={s.rowTitle}>{num(run.distanceM / 1000, 2)} km</Text>
        </View>
        <Body muted>
          {num(run.steps)} langkah, {num(run.speedKmh, 1)} km/jam,{" "}
          {clock(run.durationSec)}
        </Body>
        {run.pending ? (
          <Body muted>Tersimpan di HP, menunggu internet untuk dikirim.</Body>
        ) : null}
        <Text style={s.more}>{open ? "Tutup rincian" : "Lihat rincian"}</Text>
      </Pressable>
      {open ? (
        <View style={{ gap: Spacing.sm, marginTop: Spacing.sm }}>
          <Body>Pace: {pace(run.distanceM, run.durationSec)} menit per km</Body>
          <Body>Kalori terbakar: {num(run.kcal)} kkal</Body>
          {run.stepsEstimated ? (
            <Body muted>
              Langkah dihitung dari jarak dan tinggi badan, karena sensor HP
              tidak lengkap saat layar mati.
            </Body>
          ) : null}
          <RouteSketch route={run.route} />
        </View>
      ) : null}
    </View>
  );
}

const Arrow = ({
  text,
  label,
  onPress,
  disabled = false,
}: {
  text: string;
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) => (
  <Pressable
    onPress={onPress}
    disabled={disabled}
    accessibilityRole="button"
    accessibilityLabel={label}
    style={[s.arrow, disabled && { opacity: 0.3 }]}
  >
    <Text style={s.arrowText}>{text}</Text>
  </Pressable>
);

const s = StyleSheet.create({
  tabs: {
    flexDirection: "row",
    backgroundColor: Colors.accentSoft,
    borderRadius: 10,
    padding: 4,
  },
  tab: {
    flex: 1,
    minHeight: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
  },
  tabOn: { backgroundColor: Colors.primaryDark },
  tabText: { color: Colors.primaryDark, fontSize: 14, fontWeight: "600" },
  tabTextOn: { color: Colors.onPrimary },
  weekRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  weekText: { color: Colors.text, fontSize: 15, fontWeight: "600" },
  arrow: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  arrowText: { color: Colors.primaryDark, fontSize: 30, lineHeight: 34 },
  bars: { flexDirection: "row", gap: 6 },
  barColumn: { flex: 1, alignItems: "stretch" },
  barArea: { height: BAR_AREA, justifyContent: "flex-end", marginBottom: 4 },
  barValue: {
    color: Colors.text,
    fontSize: 11,
    textAlign: "center",
    marginBottom: 2,
  },
  day: { color: Colors.muted, fontSize: 12, textAlign: "center" },
  dayOn: { color: Colors.primaryDark, fontWeight: "800" },
  row: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.sm,
  },
  rowTop: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
  rowTitle: { color: Colors.text, fontSize: 16, fontWeight: "700" },
  more: {
    color: Colors.primaryDark,
    fontSize: 14,
    fontWeight: "600",
    paddingVertical: 6,
  },
});
