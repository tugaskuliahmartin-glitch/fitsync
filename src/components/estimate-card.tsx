import { Body, Card, Heading, Notice } from "@/components/ui";
import { Colors, Spacing } from "@/constants/theme";
import {
  bmi,
  bmiCategory,
  bmr,
  BodyData,
  normalWeight,
  targetKcal,
  tdee,
} from "@/lib/calc";
import { ageFrom } from "@/lib/date";
import { num } from "@/lib/format";
import { useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Svg, { Circle, Path, Text as SvgText } from "react-native-svg";

/** Bidang alat ukur 280 x 172, pusat lingkaran di (140, 150) */
const CX = 140;
const CY = 150;
const R = 104;
/** IMT yang tampil dari ujung kiri ke ujung kanan, dan batas kategorinya (makalah 2.4.4) */
const FROM = 15;
const TO = 30;
const LIMITS = [FROM, 18.5, 23, 25, TO];

/** Sudut dari arah atas: -90 di ujung kiri, 90 di ujung kanan */
const angleOf = (value: number) =>
  ((Math.min(TO, Math.max(FROM, value)) - FROM) / (TO - FROM)) * 180 - 90;

function point(angle: number, radius: number): [number, number] {
  const a = ((angle - 90) * Math.PI) / 180;
  return [CX + radius * Math.cos(a), CY + radius * Math.sin(a)];
}
function arc(from: number, to: number): string {
  const [x1, y1] = point(from, R);
  const [x2, y2] = point(to, R);
  return `M${x1} ${y1} A${R} ${R} 0 0 1 ${x2} ${y2}`;
}

/** Bergerak halus dari 0 ke 1 setiap kali angkanya berubah */
function useGrow(key: string) {
  const grow = useRef(new Animated.Value(0)).current;
  const [calm, setCalm] = useState(false); // pengaturan HP "kurangi gerakan"
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then(setCalm)
      .catch(() => {});
  }, []);
  useEffect(() => {
    if (calm) {
      grow.setValue(1);
      return;
    }
    grow.setValue(0);
    const move = Animated.timing(grow, {
      toValue: 1,
      duration: 900,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false, // lebar batang tidak bisa digerakkan oleh native driver
    });
    move.start();
    return () => move.stop();
  }, [key, calm, grow]);
  return grow;
}

/** Perkiraan kebutuhan tubuh: alat ukur IMT dan kalori harian. Dipakai di Profil dan formulir. */
export function EstimateCard({ body }: { body: BodyData }) {
  const { sex, birthDate, heightCm, weightKg, activity, goal } = body;
  const imt = bmi(weightKg, heightCm);
  const base = Math.round(bmr(sex, weightKg, heightCm, ageFrom(birthDate)));
  const total = Math.round(tdee(base, activity));
  const target = targetKcal(body);
  const [low, high] = normalWeight(heightCm);
  const top = Math.max(base, total, target);
  const grow = useGrow(`${imt}-${base}-${total}-${target}`);

  const change = Math.round((target / total - 1) * 100);
  const changeText =
    change === 0
      ? "Sama dengan kebutuhan harianmu"
      : `${Math.abs(change)}% di ${change > 0 ? "atas" : "bawah"} kebutuhan harianmu`;

  return (
    <Card>
      <Heading>Perkiraan kebutuhan</Heading>
      <View
        style={s.gauge}
        accessible
        accessibilityLabel={`Indeks massa tubuh ${num(imt, 1)}, ${bmiCategory(imt)}`}
      >
        <Svg width="100%" height="100%" viewBox="0 0 280 172">
          {LIMITS.slice(0, -1).map((from, i) => {
            const to = LIMITS[i + 1];
            const here = bmiCategory(imt) === bmiCategory(from);
            return (
              <Path
                key={from}
                d={arc(angleOf(from) + 1, angleOf(to) - 1)}
                stroke={here ? Colors.primary : Colors.accentSoft}
                strokeWidth={22}
                fill="none"
              />
            );
          })}
          {LIMITS.slice(1, -1).map((limit) => {
            const angle = angleOf(limit);
            const [x, y] = point(angle, R + 18);
            return (
              <SvgText
                key={limit}
                x={x}
                y={y}
                fontSize={12}
                fill={Colors.muted}
                textAnchor={angle < 0 ? "end" : "start"}
              >
                {num(limit, limit % 1 ? 1 : 0)}
              </SvgText>
            );
          })}
        </Svg>
        <Animated.View
          style={[
            s.pointer,
            {
              transform: [
                {
                  rotate: grow.interpolate({
                    inputRange: [0, 1],
                    outputRange: ["-90deg", `${angleOf(imt)}deg`],
                  }),
                },
              ],
            },
          ]}
        >
          <Svg width="100%" height="100%" viewBox="0 0 280 280">
            <Circle
              cx={140}
              cy={140 - R}
              r={13}
              fill={Colors.surface}
              stroke={Colors.primaryDark}
              strokeWidth={6}
            />
          </Svg>
        </Animated.View>
        <View style={s.center}>
          <Text style={s.imt}>{num(imt, 1)}</Text>
          <Text style={s.category}>{bmiCategory(imt)}</Text>
        </View>
      </View>
      <Text style={s.caption}>
        Indeks massa tubuh. Berat normal untuk tinggimu {low} sampai {high} kg.
      </Text>

      <Bar label="Saat istirahat (BMR)" kcal={base} top={top} grow={grow} />
      <Bar
        label="Dengan aktivitasmu (TDEE)"
        kcal={total}
        top={top}
        grow={grow}
      />
      <View style={s.target}>
        <Text style={s.targetLabel}>Target makan per hari</Text>
        <Text style={s.targetValue}>
          {num(target)} <Text style={{ fontSize: 16 }}>kkal</Text>
        </Text>
        <Text style={s.targetLabel}>{changeText}</Text>
      </View>
      {imt < 18.5 && goal === "cutting" ? (
        <Notice>
          Berat badanmu di bawah normal, jadi target Kurangi lemak tidak
          disarankan. Pilih target lain atau tanyakan dulu ke dokter.
        </Notice>
      ) : null}
      <Body muted>
        Angka ini perkiraan, bukan pengganti konsultasi dengan ahli gizi atau
        dokter.
      </Body>
    </Card>
  );
}

function Bar({
  label,
  kcal,
  top,
  grow,
}: {
  label: string;
  kcal: number;
  top: number;
  grow: Animated.Value;
}) {
  return (
    <View style={{ gap: 6 }}>
      <View style={s.barText}>
        <Text style={s.barLabel}>{label}</Text>
        <Text style={s.barValue}>{num(kcal)} kkal</Text>
      </View>
      <View style={s.track}>
        <Animated.View
          style={[
            s.fill,
            {
              width: grow.interpolate({
                inputRange: [0, 1],
                outputRange: ["0%", `${(kcal / top) * 100}%`],
              }),
            },
          ]}
        />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  gauge: {
    width: "100%",
    maxWidth: 300,
    alignSelf: "center",
    aspectRatio: 280 / 172,
  },
  // Persegi yang titik tengahnya tepat di pusat lingkaran, sehingga penunjuk berputar di jalurnya
  pointer: {
    position: "absolute",
    left: 0,
    top: `${((CY - 140) / 172) * 100}%`,
    width: "100%",
    aspectRatio: 1,
    pointerEvents: "none",
  },
  center: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
  },
  imt: { color: Colors.text, fontSize: 44, lineHeight: 50, fontWeight: "800" },
  category: { color: Colors.primaryDark, fontSize: 16, fontWeight: "700" },
  caption: {
    color: Colors.muted,
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
    marginBottom: Spacing.sm,
  },
  barText: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
  barLabel: { color: Colors.muted, fontSize: 14, flexShrink: 1 },
  barValue: { color: Colors.text, fontSize: 15, fontWeight: "700" },
  track: {
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.accentSoft,
    overflow: "hidden",
  },
  fill: { height: 10, borderRadius: 5, backgroundColor: Colors.accent },
  target: {
    backgroundColor: Colors.primaryDark,
    borderRadius: 12,
    padding: Spacing.md,
    marginTop: Spacing.sm,
  },
  targetLabel: { color: Colors.onPrimary, fontSize: 14 },
  targetValue: { color: Colors.onPrimary, fontSize: 34, fontWeight: "800" },
});
