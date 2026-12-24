import { Colors, Radius, Spacing } from "@/constants/theme";
import type { Option } from "@/data/options";
import { ReactNode, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

/**
 * Kerangka layar.
 * center=true dipakai layar login dan registrasi agar isinya di tengah.
 * tab=true dipakai layar di dalam menu bawah, karena jarak bawahnya sudah diurus menu itu.
 */
export function Screen({
  children,
  center = false,
  tab = false,
}: {
  children: ReactNode;
  center?: boolean;
  tab?: boolean;
}) {
  return (
    <SafeAreaView
      style={s.screen}
      edges={tab ? ["top", "left", "right"] : undefined}
    >
      {/* Sejak Android edge-to-edge, layar tidak mengecil sendiri saat keyboard muncul */}
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={[
            s.content,
            center && { flexGrow: 1, justifyContent: "center" },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export const Title = ({ children }: { children: ReactNode }) => (
  <Text style={s.title}>{children}</Text>
);
export const Heading = ({ children }: { children: ReactNode }) => (
  <Text style={s.heading}>{children}</Text>
);
export const Body = ({
  children,
  muted = false,
  color,
}: {
  children: ReactNode;
  muted?: boolean;
  color?: string;
}) => (
  <Text
    style={[s.body, muted && { color: Colors.muted }, color ? { color } : null]}
  >
    {children}
  </Text>
);
export const Card = ({ children }: { children: ReactNode }) => (
  <View style={s.card}>{children}</View>
);

/** Bar progres. Nilai di atas target tetap ditampilkan penuh. */
export function Progress({
  value,
  max,
  color = Colors.primary,
  track = Colors.accentSoft,
}: {
  value: number;
  max: number;
  color?: string;
  track?: string;
}) {
  const percent = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(percent) }}
      style={[s.track, { backgroundColor: track }]}
    >
      <View
        style={[s.fill, { width: `${percent}%`, backgroundColor: color }]}
      />
    </View>
  );
}

/** Pesan galat atau info di dalam kotak berwarna */
export function Notice({
  children,
  tone = "error",
}: {
  children: ReactNode;
  tone?: "error" | "info";
}) {
  const error = tone === "error";
  return (
    <View
      style={[
        s.notice,
        {
          backgroundColor: error ? Colors.dangerSoft : Colors.accentSoft,
          borderColor: error ? Colors.danger : Colors.accent,
        },
      ]}
    >
      <Text
        style={{ color: error ? Colors.danger : Colors.text, fontSize: 14 }}
      >
        {children}
      </Text>
    </View>
  );
}

export function Button({
  title,
  onPress,
  variant = "primary",
  busy = false,
  disabled = false,
}: {
  title: string;
  onPress: () => void;
  variant?: "primary" | "outline";
  busy?: boolean;
  disabled?: boolean;
}) {
  const primary = variant === "primary";
  return (
    <Pressable
      onPress={onPress}
      disabled={busy || disabled}
      style={({ pressed }) => [
        s.btn,
        primary
          ? { backgroundColor: Colors.primary }
          : { borderWidth: 1.5, borderColor: Colors.primary },
        { opacity: disabled ? 0.45 : pressed ? 0.85 : 1 },
      ]}
    >
      {busy ? (
        <ActivityIndicator
          color={primary ? Colors.onPrimary : Colors.primary}
        />
      ) : (
        <Text
          style={[
            s.btnText,
            { color: primary ? Colors.onPrimary : Colors.primaryDark },
          ]}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}

/** Teks yang bisa ditekan, misalnya Daftar atau Masuk */
export const LinkText = ({
  children,
  onPress,
}: {
  children: ReactNode;
  onPress: () => void;
}) => (
  <Text onPress={onPress} style={s.link}>
    {children}
  </Text>
);

export function Field({
  label,
  secureTextEntry,
  error,
  suffix,
  ...props
}: TextInputProps & { label: string; error?: string; suffix?: string }) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);
  return (
    <View style={{ gap: Spacing.xs }}>
      <Text style={s.label}>{label}</Text>
      <View
        style={[
          s.inputWrap,
          {
            borderColor: error
              ? Colors.danger
              : focused
                ? Colors.primary
                : Colors.border,
          },
          focused && { borderWidth: 2 },
        ]}
      >
        <TextInput
          placeholderTextColor={Colors.muted}
          autoCapitalize="none"
          accessibilityLabel={label}
          style={s.input}
          secureTextEntry={secureTextEntry && hidden}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          {...props}
        />
        {secureTextEntry ? (
          <Pressable onPress={() => setHidden((h) => !h)} hitSlop={8}>
            <Text style={s.toggle}>{hidden ? "Lihat" : "Sembunyi"}</Text>
          </Pressable>
        ) : null}
        {suffix ? <Text style={s.suffix}>{suffix}</Text> : null}
      </View>
      {error ? <Text style={s.fieldError}>{error}</Text> : null}
    </View>
  );
}

/** Memilih satu dari beberapa pilihan. row=true menjajarkan pilihan ke samping. */
export function Choice<T extends string>({
  label,
  options,
  value,
  onChange,
  error,
  row = false,
}: {
  label: string;
  options: Option<T>[];
  value: T | null;
  onChange: (value: T) => void;
  error?: string;
  row?: boolean;
}) {
  return (
    <View style={{ gap: Spacing.xs }}>
      <Text style={s.label}>{label}</Text>
      <View
        accessibilityRole="radiogroup"
        style={{ flexDirection: row ? "row" : "column", gap: Spacing.sm }}
      >
        {options.map((o) => {
          const selected = o.value === value;
          return (
            <Pressable
              key={o.value}
              onPress={() => onChange(o.value)}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              style={[
                s.option,
                row && { flex: 1 },
                error ? { borderColor: Colors.danger } : null,
                selected && {
                  borderColor: Colors.primary,
                  backgroundColor: Colors.accentSoft,
                },
              ]}
            >
              <View
                style={[s.radio, selected && { borderColor: Colors.primary }]}
              >
                {selected ? <View style={s.radioDot} /> : null}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.optionLabel}>{o.label}</Text>
                {o.hint ? <Text style={s.optionHint}>{o.hint}</Text> : null}
              </View>
            </Pressable>
          );
        })}
      </View>
      {error ? <Text style={s.fieldError}>{error}</Text> : null}
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.bg },
  content: { padding: Spacing.lg, gap: Spacing.md },
  title: { color: Colors.primary, fontSize: 34, fontWeight: "800" },
  heading: { color: Colors.text, fontSize: 22, fontWeight: "700" },
  body: { color: Colors.text, fontSize: 15, lineHeight: 21 },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius,
    padding: Spacing.md,
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  track: { height: 10, borderRadius: 5, overflow: "hidden" },
  fill: { height: 10, borderRadius: 5 },
  notice: { borderWidth: 1, borderRadius: 10, padding: 12 },
  btn: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 50,
  },
  btnText: { fontSize: 16, fontWeight: "700" },
  link: { color: Colors.primaryDark, fontSize: 15, fontWeight: "700" },
  label: { color: Colors.muted, fontSize: 13, fontWeight: "600" },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
  },
  input: {
    flex: 1,
    minWidth: 0,
    color: Colors.text,
    fontSize: 16,
    paddingVertical: 12,
  },
  toggle: {
    color: Colors.primaryDark,
    fontSize: 13,
    fontWeight: "700",
    paddingLeft: 10,
  },
  suffix: { color: Colors.muted, fontSize: 15, paddingLeft: 10 },
  fieldError: { color: Colors.danger, fontSize: 13 },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 48,
    paddingVertical: 10,
    paddingHorizontal: 9,
    borderWidth: 1,
    borderRadius: 12,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.muted,
    alignItems: "center",
    justifyContent: "center",
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.primary,
  },
  optionLabel: { color: Colors.text, fontSize: 15, fontWeight: "600" },
  optionHint: { color: Colors.muted, fontSize: 13 },
});
