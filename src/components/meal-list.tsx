import type { Meal } from "@/backend/types";
import { DishThumb } from "@/components/dish-art";
import { Body, Card, Heading } from "@/components/ui";
import { Colors, Spacing } from "@/constants/theme";
import { DISHES } from "@/data/foods";
import { num, timeOfDay } from "@/lib/format";
import { lastSevenDays, SLOTS } from "@/lib/nutrition";
import { Pressable, StyleSheet, Text, View } from "react-native";

/** Makanan yang sudah dicatat hari ini, dikelompokkan menurut waktu makan */
export function MealList({
  meals,
  onRemove,
}: {
  meals: Meal[];
  onRemove: (meal: Meal) => void;
}) {
  return (
    <Card>
      <Heading>Sudah dimakan hari ini</Heading>
      {meals.length === 0 ? (
        <Body muted>
          Belum ada catatan. Tekan &quot;Makan ini&quot; pada makanan yang kamu
          pilih.
        </Body>
      ) : null}
      {SLOTS.map(({ value, label }) => {
        const list = meals.filter((m) => m.slot === value);
        if (list.length === 0) return null;
        return (
          <View key={value} style={{ gap: Spacing.sm }}>
            <Text style={s.slot}>
              {label}: {num(list.reduce((sum, m) => sum + m.kcal, 0))} kkal
            </Text>
            {list.map((m) => {
              const dish = DISHES.find((d) => d.id === m.dishId);
              return (
                <View key={m.id} style={s.row}>
                  <View style={s.thumb}>
                    <DishThumb
                      scene={dish?.scene ?? { vessel: "plate", art: [] }}
                      size={56}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.name}>{m.name}</Text>
                    <Body muted>
                      {num(m.kcal)} kkal, {timeOfDay(m.at)}
                    </Body>
                  </View>
                  <Pressable
                    onPress={() => onRemove(m)}
                    accessibilityRole="button"
                    accessibilityLabel={`Hapus ${m.name}`}
                    style={s.remove}
                  >
                    <Text style={s.removeText}>Hapus</Text>
                  </Pressable>
                </View>
              );
            })}
          </View>
        );
      })}
    </Card>
  );
}

const DAY = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const BAR = 90;

/** Batang kalori 7 hari terakhir dengan garis target */
export function KcalWeek({
  meals,
  today,
  target,
}: {
  meals: Meal[];
  today: string;
  target: number;
}) {
  const days = lastSevenDays(meals, today);
  const top = Math.max(target * 1.15, ...days.map((d) => d.kcal));
  const height = (kcal: number) => (kcal / top) * BAR;
  return (
    <Card>
      <Heading>7 hari terakhir</Heading>
      <View style={s.chart}>
        <View style={[s.target, { bottom: height(target) }]} />
        {days.map((d) => (
          <View
            key={d.date}
            style={s.column}
            accessibilityLabel={`${d.date}: ${num(d.kcal)} kkal`}
          >
            <View
              style={[
                s.bar,
                { height: height(d.kcal) },
                d.date === today && { backgroundColor: Colors.primaryDark },
              ]}
            />
          </View>
        ))}
      </View>
      <View style={{ flexDirection: "row" }}>
        {days.map((d) => {
          const [y, m, day] = d.date.split("-").map(Number);
          return (
            <View key={d.date} style={s.column}>
              <Text style={s.day}>{DAY[new Date(y, m - 1, day).getDay()]}</Text>
              <Text style={s.kcal}>{d.kcal ? num(d.kcal) : "-"}</Text>
            </View>
          );
        })}
      </View>
      <Body muted>Garis menunjukkan target {num(target)} kkal per hari.</Body>
    </Card>
  );
}

const s = StyleSheet.create({
  slot: { color: Colors.primaryDark, fontSize: 15, fontWeight: "700" },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  thumb: {
    backgroundColor: Colors.accent,
    borderRadius: 10,
    padding: 6,
  },
  name: { color: Colors.text, fontSize: 15, fontWeight: "600" },
  remove: { minHeight: 44, justifyContent: "center", paddingLeft: 8 },
  removeText: { color: Colors.danger, fontSize: 14, fontWeight: "700" },
  chart: { flexDirection: "row", height: BAR, alignItems: "flex-end" },
  target: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: Colors.muted,
    opacity: 0.5,
  },
  column: { flex: 1, alignItems: "center" },
  bar: {
    width: "60%",
    backgroundColor: Colors.primary,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  day: { color: Colors.muted, fontSize: 12 },
  kcal: { color: Colors.text, fontSize: 12, fontWeight: "600" },
});
