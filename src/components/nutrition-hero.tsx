import { Progress } from "@/components/ui";
import { Colors, Radius, Spacing } from "@/constants/theme";
import type { Nutrients } from "@/data/foods";
import { num } from "@/lib/format";
import { StyleSheet, Text, View } from "react-native";

/** Sisa kalori hari ini beserta protein, karbohidrat, dan lemak */
export function NutritionHero({
  eaten,
  target,
}: {
  eaten: Nutrients;
  target: Nutrients;
}) {
  const left = target.kcal - Math.round(eaten.kcal);
  return (
    <View style={s.hero}>
      <Text style={s.text}>
        {left >= 0 ? "Sisa kalori hari ini" : "Di atas target hari ini"}
      </Text>
      <Text style={s.number}>
        {num(Math.abs(left))} <Text style={s.unit}>kkal</Text>
      </Text>
      <Progress
        value={eaten.kcal}
        max={target.kcal}
        color={Colors.accent}
        track="rgba(255,255,255,0.25)"
      />
      <Text style={s.text}>
        {num(eaten.kcal)} dari {num(target.kcal)} kkal sudah dimakan
      </Text>
      <View style={s.macros}>
        <Macro label="Protein" eaten={eaten.protein} target={target.protein} />
        <Macro label="Karbo" eaten={eaten.carbs} target={target.carbs} />
        <Macro label="Lemak" eaten={eaten.fat} target={target.fat} />
      </View>
    </View>
  );
}

const Macro = ({
  label,
  eaten,
  target,
}: {
  label: string;
  eaten: number;
  target: number;
}) => (
  <View style={{ flex: 1, gap: 6 }}>
    <Text style={s.label}>{label}</Text>
    <Progress
      value={eaten}
      max={target}
      color={Colors.onPrimary}
      track="rgba(255,255,255,0.25)"
    />
    <Text style={s.label}>
      {num(eaten)}/{num(target)} g
    </Text>
  </View>
);

const s = StyleSheet.create({
  hero: {
    backgroundColor: Colors.primaryDark,
    borderRadius: Radius,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  text: { color: Colors.onPrimary, fontSize: 15 },
  number: { color: Colors.onPrimary, fontSize: 48, fontWeight: "800" },
  unit: { fontSize: 20, fontWeight: "600" },
  macros: { flexDirection: "row", gap: 12, marginTop: Spacing.sm },
  label: { color: Colors.onPrimary, fontSize: 13, fontWeight: "600" },
});
