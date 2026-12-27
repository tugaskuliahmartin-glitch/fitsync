import { DishArt } from "@/components/dish-art";
import { PortionStepper } from "@/components/portion-stepper";
import { Body, Button } from "@/components/ui";
import { Colors, Radius, Spacing } from "@/constants/theme";
import { ingredientOf } from "@/data/foods";
import { num } from "@/lib/format";
import { amountText, gramsAt, nutrientsOf, Suggestion } from "@/lib/nutrition";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

/** Satu kartu rekomendasi: gambar animasi, kandungan gizi, porsi, dan tombol catat */
export function DishCard({
  suggestion,
  width,
  playing,
  badge,
  onEat,
}: {
  suggestion: Suggestion;
  width: number;
  playing: boolean;
  badge: string; // alasan makanan ini diutamakan, kosong bila tidak ada
  onEat: (portion: number) => Promise<void>;
}) {
  const { dish } = suggestion;
  const [portion, setPortion] = useState(suggestion.portion);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const n = nutrientsOf(dish, portion);

  return (
    <View style={[s.card, { width }]}>
      <View style={s.stage}>
        <DishArt scene={dish.scene} label={dish.name} playing={playing} />
        {badge ? <Text style={s.badge}>{badge}</Text> : null}
      </View>
      <View style={s.info}>
        <Text style={s.name}>{dish.name}</Text>
        <Text style={s.kcal}>
          {num(n.kcal)} <Text style={s.unit}>kkal</Text>
        </Text>
        <View style={s.macros}>
          <Macro value={n.protein} label="Protein" />
          <Macro value={n.carbs} label="Karbo" />
          <Macro value={n.fat} label="Lemak" />
        </View>
        <PortionStepper value={portion} onChange={setPortion} />
        <Pressable
          onPress={() => setOpen(!open)}
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
          style={s.toggle}
        >
          <Text style={s.toggleText}>
            {open ? "Tutup isi porsi" : "Lihat isi porsi"}
          </Text>
        </Pressable>
        {open
          ? dish.parts.map(([id, g]) => (
              <Body key={id} muted>
                {ingredientOf(id).name}: {amountText(id, gramsAt(g, portion))}
              </Body>
            ))
          : null}
        <Button
          title="Makan ini"
          busy={busy}
          onPress={async () => {
            setBusy(true);
            await onEat(portion).finally(() => setBusy(false));
          }}
        />
      </View>
    </View>
  );
}

const Macro = ({ value, label }: { value: number; label: string }) => (
  <View style={s.macro}>
    <Text style={s.macroValue}>{value} g</Text>
    <Text style={s.macroLabel}>{label}</Text>
  </View>
);

const s = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
  },
  stage: {
    backgroundColor: Colors.accent,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 4,
  },
  badge: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: Colors.primaryDark,
    color: Colors.onPrimary,
    fontSize: 12,
    fontWeight: "700",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    overflow: "hidden",
  },
  info: { padding: Spacing.md, gap: Spacing.sm, flexGrow: 1 },
  // Tinggi dua baris agar tombol semua kartu sejajar
  name: {
    color: Colors.text,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: "700",
    minHeight: 48,
  },
  kcal: { color: Colors.primaryDark, fontSize: 30, fontWeight: "800" },
  unit: { fontSize: 16, fontWeight: "600" },
  macros: { flexDirection: "row", gap: 6 },
  macro: {
    flex: 1,
    backgroundColor: Colors.accentSoft,
    borderRadius: 10,
    paddingVertical: 8,
    alignItems: "center",
  },
  macroValue: { color: Colors.primaryDark, fontSize: 16, fontWeight: "800" },
  macroLabel: { color: Colors.muted, fontSize: 12 },
  toggle: { minHeight: 44, justifyContent: "center" },
  toggleText: { color: Colors.primaryDark, fontSize: 14, fontWeight: "700" },
});
