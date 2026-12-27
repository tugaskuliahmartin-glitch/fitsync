import { Colors } from "@/constants/theme";
import { Pressable, StyleSheet, Text, View } from "react-native";

/** Deretan pilihan kecil yang bisa berpindah baris. Boleh lebih dari satu yang aktif. */
export function Chips<T extends string>({
  options,
  active,
  onPress,
  disabled = false,
}: {
  options: { value: T; label: string }[];
  active: (value: T) => boolean;
  onPress: (value: T) => void;
  disabled?: boolean;
}) {
  return (
    <View style={s.row}>
      {options.map((o) => {
        const on = active(o.value);
        return (
          <Pressable
            key={o.value}
            onPress={() => onPress(o.value)}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            style={[s.chip, on && s.on, disabled && { opacity: 0.6 }]}
          >
            <Text style={[s.text, on && { color: Colors.onPrimary }]}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  on: { backgroundColor: Colors.primaryDark, borderColor: Colors.primaryDark },
  text: { color: Colors.text, fontSize: 14, fontWeight: "600" },
});
