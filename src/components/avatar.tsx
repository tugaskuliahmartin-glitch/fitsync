import { Colors } from "@/constants/theme";
import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";

/** Huruf depan dari dua kata pertama: Martin Uji menjadi MU */
const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("");

/** Foto profil bulat. Bila belum ada foto, tampil huruf depan nama. */
export function Avatar({
  photo,
  name,
  size,
}: {
  photo?: string;
  name: string;
  size: number;
}) {
  const round = { width: size, height: size, borderRadius: size / 2 };
  return (
    <View style={[s.ring, round]} accessibilityLabel={`Foto profil ${name}`}>
      {photo ? (
        <Image source={photo} contentFit="cover" style={s.fill} />
      ) : (
        <Text style={[s.text, { fontSize: size * 0.36 }]}>
          {initials(name)}
        </Text>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  ring: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    backgroundColor: Colors.primary,
    borderWidth: 3,
    borderColor: Colors.accent,
  },
  fill: { width: "100%", height: "100%" },
  text: { color: Colors.onPrimary, fontWeight: "800" },
});
