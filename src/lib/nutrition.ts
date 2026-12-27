import type {
  Avoid,
  DayKind,
  Goal,
  Meal,
  MealSlot,
  Profile,
} from "@/backend/types";
import {
  Dish,
  DISHES,
  IngredientId,
  ingredientOf,
  Nutrients,
} from "@/data/foods";
import { targetKcal } from "./calc";
import { addDays } from "./date";

/** Protein dalam gram per kg berat badan (makalah 3.3.4 poin 5: 1,6 sampai 2,2) */
export const PROTEIN_PER_KG: Record<Goal, number> = {
  bulking: 1.8,
  cutting: 2, // lebih tinggi agar otot terjaga saat kalori dikurangi
  maintenance: 1.6,
};
/** Keputusan desain: bagian kalori dari lemak. Sisanya menjadi karbohidrat. */
export const FAT_SHARE: Record<Goal, number> = {
  bulking: 0.25,
  cutting: 0.25,
  maintenance: 0.3,
};
/** Protein paling banyak 35% kalori, batas atas rentang anjuran Institute of Medicine */
const MAX_PROTEIN_SHARE = 0.35;

/** Target gizi satu hari. Kalorinya sama persis dengan yang tampil di Beranda. */
export function dailyTarget(p: Profile, today = new Date()): Nutrients {
  const kcal = targetKcal(p, today);
  const protein = Math.min(
    PROTEIN_PER_KG[p.goal] * p.weightKg,
    (kcal * MAX_PROTEIN_SHARE) / 4,
  );
  const fat = (kcal * FAT_SHARE[p.goal]) / 9;
  return {
    kcal,
    protein: Math.round(protein),
    fat: Math.round(fat),
    carbs: Math.round((kcal - protein * 4 - fat * 9) / 4),
  };
}

/** Keputusan desain: pembagian kalori harian ke setiap waktu makan */
export const SLOT_SHARE: Record<MealSlot, number> = {
  breakfast: 0.25,
  lunch: 0.3,
  snack: 0.15,
  dinner: 0.3,
};
export const SLOTS: { value: MealSlot; label: string }[] = [
  { value: "breakfast", label: "Sarapan" },
  { value: "lunch", label: "Makan siang" },
  { value: "snack", label: "Camilan" },
  { value: "dinner", label: "Makan malam" },
];

/** Waktu makan yang dibuka lebih dulu, mengikuti jam HP */
export function slotAt(hour: number): MealSlot {
  if (hour >= 4 && hour < 10) return "breakfast";
  if (hour >= 10 && hour < 15) return "lunch";
  if (hour >= 15 && hour < 18) return "snack";
  return "dinner";
}

export function sumNutrients(list: Nutrients[]): Nutrients {
  return list.reduce(
    (a, b) => ({
      kcal: a.kcal + b.kcal,
      protein: a.protein + b.protein,
      fat: a.fat + b.fat,
      carbs: a.carbs + b.carbs,
    }),
    { kcal: 0, protein: 0, fat: 0, carbs: 0 },
  );
}

/** Kandungan gizi satu bahan sebanyak beberapa gram */
export function nutrientsIn(id: IngredientId, grams: number): Nutrients {
  const [kcal, protein, fat, carbs] = ingredientOf(id).per100;
  const k = grams / 100;
  return {
    kcal: kcal * k,
    protein: protein * k,
    fat: fat * k,
    carbs: carbs * k,
  };
}

/** Berat satu bahan pada porsi tertentu, dibulatkan ke 5 gram agar mudah ditimbang */
export const gramsAt = (grams: number, portion: number) =>
  Math.max(5, Math.round((grams * portion) / 5) * 5);

/** Kandungan gizi satu makanan, dijumlahkan dari berat bahan yang tampil di layar */
export function nutrientsOf(dish: Dish, portion = 1): Nutrients {
  const total = sumNutrients(
    dish.parts.map(([id, g]) => nutrientsIn(id, gramsAt(g, portion))),
  );
  return {
    kcal: Math.round(total.kcal),
    protein: Math.round(total.protein),
    fat: Math.round(total.fat),
    carbs: Math.round(total.carbs),
  };
}

/**
 * Jatah kalori untuk satu waktu makan. Sisa hari ini dibagi ke waktu makan yang belum terisi,
 * lalu dibatasi 50 sampai 120 persen jatah biasa agar tidak ada makan yang terlalu sedikit
 * atau terlalu banyak walau catatan sebelumnya kosong atau berlebih.
 */
export function slotTarget(
  slot: MealSlot,
  target: number,
  meals: Pick<Meal, "slot" | "kcal">[],
): number {
  const index = SLOTS.findIndex((s) => s.value === slot);
  const open = SLOTS.filter(
    (s, i) =>
      s.value === slot || (i > index && !meals.some((m) => m.slot === s.value)),
  );
  const shares = open.reduce((sum, s) => sum + SLOT_SHARE[s.value], 0);
  // Catatan pada waktu makan ini sendiri tidak dihitung, agar jatahnya tidak menyusut setelah dicatat
  const eaten = meals
    .filter((m) => m.slot !== slot)
    .reduce((sum, m) => sum + m.kcal, 0);
  const usual = target * SLOT_SHARE[slot];
  const wanted = ((target - eaten) * SLOT_SHARE[slot]) / shares;
  return Math.round(Math.min(usual * 1.2, Math.max(usual * 0.5, wanted)));
}

export const MIN_PORTION = 0.5;
export const MAX_PORTION = 2;
const clampPortion = (p: number) =>
  Math.min(MAX_PORTION, Math.max(MIN_PORTION, p));

/** Porsi terdekat dengan jatah kalori, kelipatan seperempat */
export const portionFor = (dish: Dish, kcal: number) =>
  clampPortion(Math.round((kcal / nutrientsOf(dish).kcal) * 4) / 4);

/** Yang diutamakan hari ini, menurut menu Latihan dan Lari */
export type Focus = "protein" | "carbs" | null;

export function focusOf(day: {
  kind: DayKind | null; // null bila program belum dipilih
  workoutDone: boolean;
  runKm: number;
}): Focus {
  if (day.kind === "strength" && day.workoutDone) return "protein";
  if (day.runKm >= 3) return "carbs";
  if ((day.kind === "strength" || day.kind === "cardio") && !day.workoutDone)
    return "carbs";
  return null;
}

/** Angka acak yang tetap sama untuk tanggal dan makanan yang sama */
function shuffleKey(text: string): number {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  return (h ^ (h >>> 13)) >>> 0;
}

const avoids = (dish: Dish, avoid: Avoid[]) =>
  dish.parts.some(([id]) => {
    const tag = ingredientOf(id).avoid;
    return !!tag && avoid.includes(tag);
  });

export type Suggestion = {
  dish: Dish;
  portion: number;
  best: boolean; // paling cocok dengan latihan hari ini
};

/**
 * Makanan untuk satu waktu makan: sesuai pencapaian, tanpa bahan yang dihindari,
 * urutannya berganti setiap hari, dan yang sudah dimakan hari ini diletakkan di belakang.
 */
export function suggest(options: {
  goal: Goal;
  slot: MealSlot;
  date: string;
  kcal: number;
  avoid?: Avoid[];
  eatenIds?: string[];
  focus?: Focus;
}): Suggestion[] {
  const { goal, slot, date, kcal, avoid = [], eatenIds = [], focus } = options;
  const list = DISHES.filter(
    (d) =>
      d.goals.includes(goal) && d.slots.includes(slot) && !avoids(d, avoid),
  )
    .map((dish) => ({
      dish,
      portion: portionFor(dish, kcal),
      eaten: eatenIds.includes(dish.id),
      order: shuffleKey(date + slot + dish.id),
    }))
    .sort((a, b) => Number(a.eaten) - Number(b.eaten) || a.order - b.order);

  const amount = (x: (typeof list)[number]) =>
    focus ? nutrientsOf(x.dish, x.portion)[focus] : 0;
  const fresh = list.filter((x) => !x.eaten);
  const best =
    focus && fresh.length > 0
      ? fresh.reduce((a, b) => (amount(b) > amount(a) ? b : a))
      : null;
  return [...(best ? [best] : []), ...list.filter((x) => x !== best)].map(
    ({ dish, portion }) => ({ dish, portion, best: dish === best?.dish }),
  );
}

/** Contoh: "110 g, kira-kira 2 butir" */
export function amountText(id: IngredientId, grams: number): string {
  const unit = ingredientOf(id).unit;
  if (!unit) return `${grams} g`;
  const count = Math.round((grams / unit[0]) * 2) / 2;
  if (count < 0.5) return `${grams} g`;
  const whole = Math.floor(count);
  const half = count % 1 ? "½" : "";
  return `${grams} g, kira-kira ${whole || ""}${half} ${unit[1]}`;
}

/** Total kalori per hari untuk 7 hari terakhir, dari yang terlama */
export const lastSevenDays = (meals: Meal[], today: string) =>
  Array.from({ length: 7 }, (_, i) => addDays(today, i - 6)).map((date) => ({
    date,
    kcal: sumNutrients(meals.filter((m) => m.date === date)).kcal,
  }));
