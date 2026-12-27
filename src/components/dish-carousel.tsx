import { DishCard } from "@/components/dish-card";
import { Body } from "@/components/ui";
import { Spacing } from "@/constants/theme";
import type { Suggestion } from "@/lib/nutrition";
import { useIsFocused } from "expo-router";
import { useState } from "react";
import { ScrollView, useWindowDimensions } from "react-native";

const GAP = 12;

/** Kartu makanan yang digeser ke samping. Hanya kartu yang sedang dilihat yang bergerak. */
export function DishCarousel({
  suggestions,
  badgeOf,
  onEat,
}: {
  suggestions: Suggestion[];
  badgeOf: (s: Suggestion) => string;
  onEat: (s: Suggestion, portion: number) => Promise<void>;
}) {
  const screen = useWindowDimensions().width;
  const focused = useIsFocused(); // berhenti bergerak saat menu lain dibuka
  const [active, setActive] = useState(0);
  // Kartu berikutnya sengaja terlihat sedikit agar jelas bisa digeser
  const width = Math.min(340, screen - Spacing.lg * 2 - 28);

  return (
    <>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={width + GAP}
        decelerationRate="fast"
        scrollEventThrottle={50}
        onScroll={(e) => {
          const at = Math.round(e.nativeEvent.contentOffset.x / (width + GAP));
          setActive(Math.min(suggestions.length - 1, Math.max(0, at)));
        }}
        style={{ marginHorizontal: -Spacing.lg }}
        contentContainerStyle={{
          gap: GAP,
          paddingHorizontal: Spacing.lg,
          alignItems: "flex-start",
        }}
      >
        {suggestions.map((x, i) => (
          <DishCard
            key={`${x.dish.id}-${x.portion}`}
            suggestion={x}
            width={width}
            playing={focused && i === active}
            badge={badgeOf(x)}
            onEat={(portion) => onEat(x, portion)}
          />
        ))}
      </ScrollView>
      <Body muted>
        Pilihan {active + 1} dari {suggestions.length}. Geser untuk melihat yang
        lain.
      </Body>
    </>
  );
}
