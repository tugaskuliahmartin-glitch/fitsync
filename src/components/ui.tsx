import { ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors, Radius, Spacing } from "@/constants/theme";

// header=true dipakai layar yang sudah punya header Stack, agar area atas tidak dobel
export function Screen({
  children,
  header = false,
}: {
  children: ReactNode;
  header?: boolean;
}) {
  return (
    <SafeAreaView style={s.screen} edges={header ? [] : ["top"]}>
      <ScrollView
        contentContainerStyle={s.content}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export const H1 = ({ children }: { children: ReactNode }) => (
  <Text style={s.h1}>{children}</Text>
);
export const H2 = ({ children }: { children: ReactNode }) => (
  <Text style={s.h2}>{children}</Text>
);
export const P = ({
  children,
  muted = false,
  color,
}: {
  children: ReactNode;
  muted?: boolean;
  color?: string;
}) => (
  <Text
    style={[s.p, muted && { color: Colors.muted }, color ? { color } : null]}
  >
    {children}
  </Text>
);
export const Card = ({ children }: { children: ReactNode }) => (
  <View style={s.card}>{children}</View>
);

export function Btn({
  title,
  onPress,
  variant = "primary",
  busy = false,
  disabled = false,
}: {
  title: string;
  onPress: () => void;
  variant?: "primary" | "ghost" | "danger";
  busy?: boolean;
  disabled?: boolean;
}) {
  const bg =
    variant === "primary"
      ? Colors.primary
      : variant === "danger"
        ? Colors.danger
        : "transparent";
  const fg = variant === "primary" ? "#052E16" : Colors.text;
  return (
    <Pressable
      onPress={onPress}
      disabled={busy || disabled}
      style={({ pressed }) => [
        s.btn,
        { backgroundColor: bg, opacity: pressed || disabled ? 0.7 : 1 },
        variant === "ghost" && { borderWidth: 1, borderColor: Colors.border },
      ]}
    >
      {busy ? (
        <ActivityIndicator color={fg} />
      ) : (
        <Text style={[s.btnText, { color: fg }]}>{title}</Text>
      )}
    </Pressable>
  );
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={{ gap: Spacing.xs }}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        placeholderTextColor={Colors.muted}
        autoCapitalize="none"
        style={s.input}
        {...props}
      />
    </View>
  );
}

export function Chips<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <View style={s.chips}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            style={[
              s.chip,
              on && {
                backgroundColor: Colors.primary,
                borderColor: Colors.primary,
              },
            ]}
          >
            <Text
              style={{ color: on ? "#052E16" : Colors.text, fontWeight: "600" }}
            >
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Bar({
  value,
  max,
  color = Colors.primary,
}: {
  value: number;
  max: number;
  color?: string;
}) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <View style={s.barBg}>
      <View
        style={{
          width: `${pct}%`,
          height: "100%",
          backgroundColor: color,
          borderRadius: 6,
        }}
      />
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.bg },
  content: { padding: Spacing.md, gap: Spacing.md },
  h1: { color: Colors.text, fontSize: 26, fontWeight: "800" },
  h2: { color: Colors.text, fontSize: 18, fontWeight: "700" },
  p: { color: Colors.text, fontSize: 15 },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  btn: { paddingVertical: 14, borderRadius: 12, alignItems: "center" },
  btnText: { fontSize: 16, fontWeight: "700" },
  label: { color: Colors.muted, fontSize: 13 },
  input: {
    backgroundColor: Colors.bg,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.sm },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  barBg: {
    height: 10,
    borderRadius: 6,
    backgroundColor: Colors.bg,
    overflow: "hidden",
  },
});
