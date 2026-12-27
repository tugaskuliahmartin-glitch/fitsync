import { Colors } from "@/constants/theme";
import { num } from "@/lib/format";
import { MAX_PORTION, MIN_PORTION } from "@/lib/nutrition";
import { Pressable, StyleSheet, Text, View } from "react-native";

/** Mengubah porsi per seperempat */
export function PortionStepper({
  value,
  onChange,
}: {
  value: number;
  onChange: (value: number) => void;
}) {
  const digits = value % 1 === 0 ? 0 : value % 0.5 === 0 ? 1 : 2;
  return (
    <View style={s.row}>
      <Step
        text="−"
        label="Kurangi porsi"
        disabled={value <= MIN_PORTION}
        onPress={() => onChange(value - 0.25)}
      />
      <Text style={s.value}>{num(value, digits)} porsi</Text>
      <Step
        text="+"
        label="Tambah porsi"
        disabled={value >= MAX_PORTION}
        onPress={() => onChange(value + 0.25)}
      />
    </View>
  );
}

const Step = ({
  text,
  label,
  disabled,
  onPress,
}: {
  text: string;
  label: string;
  disabled: boolean;
  onPress: () => void;
}) => (
  <Pressable
    onPress={onPress}
    disabled={disabled}
    accessibilityRole="button"
    accessibilityLabel={label}
    style={[s.step, disabled && { opacity: 0.35 }]}
  >
    <Text style={s.stepText}>{text}</Text>
  </Pressable>
);

const s = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  value: { color: Colors.text, fontSize: 16, fontWeight: "700" },
  step: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.accentSoft,
  },
  stepText: { color: Colors.primaryDark, fontSize: 24, fontWeight: "700" },
});
