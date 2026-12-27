import { DishThumb, FoodIcon } from "@/components/dish-art";
import { PortionStepper } from "@/components/portion-stepper";
import { Body, Button, Card, Field, Heading } from "@/components/ui";
import { Colors } from "@/constants/theme";
import type { ArtId } from "@/data/food-art";
import {
  DISHES,
  IngredientId,
  ingredientOf,
  INGREDIENTS,
  Nutrients,
  Scene,
} from "@/data/foods";
import { num } from "@/lib/format";
import { nutrientsIn, nutrientsOf } from "@/lib/nutrition";
import { parseNumber } from "@/lib/profile-input";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

export type NewMeal = Nutrients & {
  name: string;
  dishId: string;
  portion: number;
};

type Item = {
  key: string;
  name: string;
  hint: string;
  art?: ArtId;
  scene?: Scene;
  dishId?: string;
  ingredient?: IngredientId;
};
/** Semua makanan dan bahan yang bisa dicari */
const ITEMS: Item[] = [
  ...DISHES.map((d) => ({
    key: d.id,
    name: d.name,
    hint: `${num(nutrientsOf(d).kcal)} kkal per porsi`,
    scene: d.scene,
    dishId: d.id,
  })),
  ...(Object.keys(INGREDIENTS) as IngredientId[]).map((id) => {
    const x = ingredientOf(id);
    return {
      key: id,
      name: x.name,
      hint: `${num(x.per100[0])} kkal per 100 g`,
      art: x.art,
      ingredient: id,
    };
  }),
];

const inRange = (text: string, min: number, max: number) => {
  const n = parseNumber(text);
  return n !== null && n >= min && n <= max ? n : null;
};

/** Mencatat makanan di luar rekomendasi: cari di daftar, atau isi sendiri kalorinya */
export function MealAdd({
  slotLabel,
  onAdd,
}: {
  slotLabel: string;
  onAdd: (meal: NewMeal) => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [item, setItem] = useState<Item | null>(null);
  const [portion, setPortion] = useState(1);
  const [grams, setGrams] = useState("100");
  const [kcal, setKcal] = useState("");
  const [busy, setBusy] = useState(false);

  if (!open)
    return (
      <Button
        title="Catat makanan lain"
        variant="outline"
        onPress={() => setOpen(true)}
      />
    );

  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const found =
    words.length === 0
      ? []
      : ITEMS.filter((x) =>
          words.every((w) => x.name.toLowerCase().includes(w)),
        )
          // Yang namanya diawali kata pencarian tampil lebih dulu
          .sort(
            (a, b) =>
              Number(b.name.toLowerCase().startsWith(words[0])) -
              Number(a.name.toLowerCase().startsWith(words[0])),
          )
          .slice(0, 6);

  function reset() {
    setQuery("");
    setItem(null);
    setPortion(1);
    setGrams("100");
    setKcal("");
  }

  /** Makanan yang siap dicatat, atau null bila isiannya belum lengkap */
  function result(): NewMeal | null {
    if (item?.dishId) {
      const dish = DISHES.find((d) => d.id === item.dishId);
      return dish
        ? {
            ...nutrientsOf(dish, portion),
            name: dish.name,
            dishId: dish.id,
            portion,
          }
        : null;
    }
    if (item?.ingredient) {
      const g = inRange(grams, 1, 2000);
      return g === null
        ? null
        : {
            ...nutrientsIn(item.ingredient, g),
            name: `${item.name} ${num(g)} g`,
            dishId: "",
            portion: 1,
          };
    }
    const k = inRange(kcal, 1, 5000);
    const name = query.trim();
    return k === null || name.length < 2
      ? null
      : { kcal: k, protein: 0, fat: 0, carbs: 0, name, dishId: "", portion: 1 };
  }
  const ready = result();

  async function add() {
    if (!ready) return;
    setBusy(true);
    try {
      await onAdd(ready);
      reset();
      setOpen(false);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <Heading>Catat makanan lain</Heading>
      <Body muted>Dicatat untuk {slotLabel.toLowerCase()}.</Body>
      {item ? (
        <>
          <View style={s.row}>
            <Picture item={item} />
            <Text style={s.name}>{item.name}</Text>
          </View>
          {item.dishId ? (
            <PortionStepper value={portion} onChange={setPortion} />
          ) : (
            <Field
              label="Berat yang dimakan"
              value={grams}
              onChangeText={setGrams}
              keyboardType="decimal-pad"
              suffix="gram"
              maxLength={6}
              error={ready ? undefined : "Isi antara 1 dan 2.000 gram."}
            />
          )}
          {ready ? (
            <Body>
              {num(ready.kcal)} kkal, protein {num(ready.protein)} g, karbo{" "}
              {num(ready.carbs)} g, lemak {num(ready.fat)} g
            </Body>
          ) : null}
        </>
      ) : (
        <>
          <Field
            label="Nama makanan"
            value={query}
            onChangeText={setQuery}
            placeholder="Contoh: tempe"
            maxLength={60}
          />
          {found.map((x) => (
            <Pressable
              key={x.key}
              onPress={() => setItem(x)}
              accessibilityRole="button"
              style={s.row}
            >
              <Picture item={x} />
              <View style={{ flex: 1 }}>
                <Text style={s.name}>{x.name}</Text>
                <Body muted>{x.hint}</Body>
              </View>
            </Pressable>
          ))}
          {words.length > 0 && found.length === 0 ? (
            <>
              <Body muted>
                Belum ada di daftar. Isi kalorinya, misalnya dari label kemasan.
              </Body>
              <Field
                label="Kalori"
                value={kcal}
                onChangeText={setKcal}
                keyboardType="decimal-pad"
                suffix="kkal"
                maxLength={6}
              />
            </>
          ) : null}
        </>
      )}
      <Button title="Catat" onPress={add} busy={busy} disabled={!ready} />
      <Button
        title={item ? "Cari yang lain" : "Batal"}
        variant="outline"
        onPress={() => {
          if (item) setItem(null);
          else {
            reset();
            setOpen(false);
          }
        }}
      />
    </Card>
  );
}

const Picture = ({ item }: { item: Item }) => (
  <View style={s.picture}>
    {item.scene ? <DishThumb scene={item.scene} size={56} /> : null}
    {item.art ? <FoodIcon id={item.art} size={42} /> : null}
  </View>
);

const s = StyleSheet.create({
  picture: {
    width: 64,
    height: 50,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.accent,
  },
  row: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 52 },
  name: { color: Colors.text, fontSize: 16, fontWeight: "600", flexShrink: 1 },
});
