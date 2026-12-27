import { describeError } from "@/backend/errors";
import {
  getMeals,
  keepMeal,
  removeMeal,
  saveFoodChoice,
} from "@/backend/meals";
import { getRuns } from "@/backend/runs";
import type { Avoid, DayKind, Goal, Meal, MealSlot } from "@/backend/types";
import { getWorkouts } from "@/backend/workouts";
import { Chips } from "@/components/chips";
import { DishCarousel } from "@/components/dish-carousel";
import { MealAdd, NewMeal } from "@/components/meal-add";
import { KcalWeek, MealList } from "@/components/meal-list";
import { NutritionHero } from "@/components/nutrition-hero";
import { Body, Button, Card, Heading, Notice, Screen } from "@/components/ui";
import { Colors } from "@/constants/theme";
import { useAuth } from "@/context/auth-context";
import { AVOID_OPTIONS, GOAL_OPTIONS } from "@/data/options";
import { todayKey } from "@/lib/date";
import { num } from "@/lib/format";
import {
  dailyTarget,
  Focus,
  focusOf,
  nutrientsOf,
  slotAt,
  SLOTS,
  slotTarget,
  suggest,
  sumNutrients,
} from "@/lib/nutrition";
import { planFor } from "@/lib/workout";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator } from "react-native";

type Data = {
  today: string;
  meals: Meal[]; // semua tanggal
  plan: { kind: DayKind; title: string } | null; // null bila program belum dipilih
  workoutDone: boolean;
  runKm: number;
  runKcal: number;
};

const BADGE: Record<Exclude<Focus, null>, string> = {
  protein: "Protein tertinggi",
  carbs: "Karbohidrat tertinggi",
};

/** Menu Kalori: sisa kalori, rekomendasi makanan menurut pencapaian, dan catatan makan */
export default function Kalori() {
  const { profile, reload } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<Data | null>(null);
  const [slot, setSlot] = useState<MealSlot>(() =>
    slotAt(new Date().getHours()),
  );
  const [offline, setOffline] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState("");
  const [added, setAdded] = useState("");
  const uid = profile?.uid;
  const goal = profile?.goal;
  const workout = profile?.workout;

  const load = useCallback(async () => {
    if (!uid || !goal) return;
    const today = todayKey();
    const [food, training, running] = await Promise.all([
      getMeals(uid),
      getWorkouts(uid),
      getRuns(uid),
    ]);
    const plan = workout
      ? planFor(
          goal,
          workout.place,
          workout.startDate,
          today,
          training.logs.filter((l) => l.date < today),
        )
      : null;
    const runs = running.runs.filter((r) => r.date === today);
    setOffline(!!food.error);
    setData({
      today,
      meals: food.meals,
      plan: plan && { kind: plan.kind, title: plan.title },
      workoutDone: training.logs.some((l) => l.date === today),
      runKm: runs.reduce((sum, r) => sum + r.distanceM, 0) / 1000,
      runKcal: runs.reduce((sum, r) => sum + r.kcal, 0),
    });
  }, [uid, goal, workout]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  if (!profile || !goal) return null;
  if (!data)
    return (
      <Screen tab>
        <Heading>Kalori</Heading>
        <ActivityIndicator size="large" color={Colors.primary} />
      </Screen>
    );

  const { today, plan, workoutDone, runKm, runKcal } = data;
  const meals = data.meals.filter((m) => m.date === today);
  const target = dailyTarget(profile);
  const slotLabel = SLOTS.find((x) => x.value === slot)?.label ?? "";
  const slotKcal = slotTarget(slot, target.kcal, meals);
  const inSlot = meals.filter((m) => m.slot === slot);
  const focus = focusOf({ kind: plan?.kind ?? null, workoutDone, runKm });
  const avoid = profile.avoid ?? [];
  const suggestions = suggest({
    goal,
    slot,
    date: today,
    kcal: slotKcal,
    avoid,
    // Yang baru dicatat pada waktu makan ini tetap di tempatnya agar kartu tidak meloncat
    eatenIds: meals.filter((m) => m.slot !== slot).map((m) => m.dishId),
    focus,
  });

  async function eat(food: NewMeal) {
    if (!profile) return;
    const at = Date.now();
    const meal: Meal = {
      id: `${profile.uid}_${at}`,
      uid: profile.uid,
      date: todayKey(),
      slot,
      at,
      dishId: food.dishId,
      name: food.name,
      portion: food.portion,
      kcal: Math.round(food.kcal),
      protein: Math.round(food.protein),
      fat: Math.round(food.fat),
      carbs: Math.round(food.carbs),
    };
    await keepMeal(meal); // aman di HP dulu
    setData((old) => (old ? { ...old, meals: [...old.meals, meal] } : old));
    setAdded(`${meal.name} dicatat untuk ${slotLabel.toLowerCase()}.`);
    load(); // mengirim ke server di belakang layar
  }

  async function remove(meal: Meal) {
    await removeMeal(meal);
    setAdded("");
    setData((old) =>
      old ? { ...old, meals: old.meals.filter((m) => m.id !== meal.id) } : old,
    );
    load();
  }

  async function choose(choice: { goal?: Goal; avoid?: Avoid[] }) {
    if (!profile) return;
    setSaving(true);
    setFailure("");
    setAdded("");
    try {
      await saveFoodChoice(profile.uid, choice);
      await reload();
    } catch (e) {
      setFailure(describeError(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen tab>
      <Heading>Kalori</Heading>
      <NutritionHero eaten={sumNutrients(meals)} target={target} />

      <Card>
        <Heading>Latihanmu hari ini</Heading>
        {plan ? (
          <Body>{trainingText(plan, workoutDone)}</Body>
        ) : (
          <>
            <Body>
              Pilih program latihan dulu agar makanan disesuaikan dengan latihan
              harianmu.
            </Body>
            <Button
              title="Pilih program latihan"
              variant="outline"
              onPress={() => router.navigate("/latihan")}
            />
          </>
        )}
        {runKm > 0 ? (
          <Body muted>
            Lari dan jalan {num(runKm, 1)} km, sekitar {num(runKcal)} kkal.
            Angka ini tidak menambah target makan karena tingkat aktivitas di
            profilmu sudah memperhitungkan olahraga.
          </Body>
        ) : null}
      </Card>

      <Heading>Makanan untuk pencapaianmu</Heading>
      <Chips
        options={GOAL_OPTIONS}
        active={(v) => v === goal}
        disabled={saving}
        onPress={(v) => {
          if (v !== goal) choose({ goal: v });
        }}
      />
      <Body muted>
        Mengganti pencapaian juga mengubah target di Beranda dan program di
        Latihan.
      </Body>
      {failure ? <Notice>{failure}</Notice> : null}

      <Chips
        options={SLOTS.map((x) => ({
          ...x,
          label: meals.some((m) => m.slot === x.value)
            ? `✓ ${x.label}`
            : x.label,
        }))}
        active={(v) => v === slot}
        onPress={(v) => {
          setSlot(v);
          setAdded("");
        }}
      />
      <Body>
        {slotLabel}: sekitar {num(slotKcal)} kkal
        {inSlot.length > 0
          ? `, sudah dicatat ${num(sumNutrients(inSlot).kcal)} kkal`
          : ""}
      </Body>

      {suggestions.length > 0 ? (
        <DishCarousel
          key={`${goal}-${slot}-${avoid.join()}`}
          suggestions={suggestions}
          badgeOf={(x) =>
            inSlot.some((m) => m.dishId === x.dish.id)
              ? "✓ Sudah dicatat"
              : x.best && focus
                ? BADGE[focus]
                : ""
          }
          onEat={(x, portion) =>
            eat({
              ...nutrientsOf(x.dish, portion),
              name: x.dish.name,
              dishId: x.dish.id,
              portion,
            })
          }
        />
      ) : (
        <Notice tone="info">
          Tidak ada makanan yang cocok karena terlalu banyak bahan yang
          dihindari. Kurangi pilihan di bagian bawah layar ini.
        </Notice>
      )}
      {added ? <Notice tone="info">{added}</Notice> : null}
      <MealAdd slotLabel={slotLabel} onAdd={eat} />

      <MealList meals={meals} onRemove={remove} />
      <KcalWeek meals={data.meals} today={today} target={target.kcal} />

      <Card>
        <Heading>Bahan yang dihindari</Heading>
        <Chips
          options={AVOID_OPTIONS}
          active={(v) => avoid.includes(v)}
          disabled={saving}
          onPress={(v) =>
            choose({
              avoid: avoid.includes(v)
                ? avoid.filter((a) => a !== v)
                : [...avoid, v],
            })
          }
        />
        <Body muted>
          Pilihan ini melihat bahan utama saja. Bila kamu punya alergi, tetap
          periksa bumbu dan cara memasaknya.
        </Body>
      </Card>

      {offline ? (
        <Notice tone="info">
          Catatan dibaca dari HP karena server belum terjangkau. Makanan yang
          kamu catat tetap tersimpan dan dikirim saat internet tersambung.
        </Notice>
      ) : null}
      <Body muted>
        Kandungan gizi per 100 gram dari Tabel Komposisi Pangan Indonesia,
        Kementerian Kesehatan. Angkanya perkiraan dan tidak menggantikan saran
        ahli gizi.
      </Body>
    </Screen>
  );
}

function trainingText(
  plan: { kind: DayKind; title: string },
  done: boolean,
): string {
  if (plan.kind === "rest")
    return "Hari istirahat. Tubuh tetap memulihkan otot, jadi target makanmu tidak berkurang.";
  if (plan.kind === "light")
    return `${plan.title}, latihan ringan. Makan seperti biasa sesuai target.`;
  if (!done)
    return `${plan.title} belum dikerjakan. Makanan berkarbohidrat sebelum latihan memberi tenaga.`;
  return plan.kind === "strength"
    ? `${plan.title} selesai. Makanan berprotein membantu otot pulih dan tumbuh.`
    : `${plan.title} selesai. Karbohidrat dan minum yang cukup mengembalikan tenagamu.`;
}
