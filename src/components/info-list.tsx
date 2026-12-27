import { Colors } from "@/constants/theme";
import { SymbolView, SymbolViewProps } from "expo-symbols";
import { StyleSheet, Text, View } from "react-native";

export type IconName = Extract<SymbolViewProps["name"], object>["android"];
export type Info = { icon: IconName; label: string; value: string };

/** Daftar keterangan yang hanya dibaca: ikon, nama data di kiri, isinya di kanan */
export const InfoList = ({ items }: { items: Info[] }) => (
  <View>
    {items.map((x, i) => (
      <View key={x.label} style={[s.row, i > 0 && s.line]} accessible>
        <SymbolView
          name={{ android: x.icon, web: x.icon }}
          tintColor={Colors.primary}
          size={22}
        />
        <Text style={s.label}>{x.label}</Text>
        <Text style={[s.value, !x.value && s.empty]}>
          {x.value || "Belum diisi"}
        </Text>
      </View>
    ))}
  </View>
);

const s = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 50,
    paddingVertical: 10,
  },
  line: { borderTopWidth: 1, borderTopColor: Colors.border },
  label: { color: Colors.muted, fontSize: 15 },
  value: {
    flex: 1,
    color: Colors.text,
    fontSize: 15,
    fontWeight: "600",
    textAlign: "right",
  },
  empty: { color: Colors.muted, fontWeight: "400" },
});
