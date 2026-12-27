import { Avatar } from "@/components/avatar";
import { EstimateCard } from "@/components/estimate-card";
import { InfoList } from "@/components/info-list";
import { LogoutButton } from "@/components/logout-button";
import { Button, Card, Heading, Screen } from "@/components/ui";
import { Colors, Spacing } from "@/constants/theme";
import { useAuth } from "@/context/auth-context";
import {
  ACTIVITY_OPTIONS,
  GOAL_OPTIONS,
  Option,
  SEX_OPTIONS,
} from "@/data/options";
import { dateText } from "@/lib/date";
import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

const labelOf = <T extends string>(options: Option<T>[], value: T) =>
  options.find((o) => o.value === value)?.label ?? "";
const withUnit = (value: number, unit: string) =>
  `${String(value).replace(".", ",")} ${unit}`;

/** Menu Profil: hanya menampilkan. Semua perubahan dilakukan di layar Edit profil. */
export default function Profil() {
  const { profile: p } = useAuth();
  const router = useRouter();
  if (!p) return null;

  return (
    <Screen tab>
      <View style={s.header}>
        <Avatar photo={p.photo} name={p.fullName} size={84} />
        <View style={{ flex: 1 }}>
          <Text style={s.name}>{p.fullName}</Text>
          <Text style={s.email}>{p.email}</Text>
        </View>
      </View>

      <InfoList
        items={[
          { icon: "person", label: "Nama lengkap", value: p.fullName },
          {
            icon: "wc",
            label: "Jenis kelamin",
            value: labelOf(SEX_OPTIONS, p.sex),
          },
          {
            icon: "cake",
            label: "Tanggal lahir",
            value: dateText(p.birthDate),
          },
          { icon: "location_city", label: "Kota tinggal", value: p.city ?? "" },
          { icon: "call", label: "Nomor telepon", value: p.phone },
        ]}
      />
      <Button title="Edit profil" onPress={() => router.push("/edit-profil")} />

      <Card>
        <Heading>Target</Heading>
        <InfoList
          items={[
            {
              icon: "flag",
              label: "Ingin dicapai",
              value: labelOf(GOAL_OPTIONS, p.goal),
            },
            {
              icon: "directions_run",
              label: "Aktivitas",
              value: labelOf(ACTIVITY_OPTIONS, p.activity),
            },
            {
              icon: "height",
              label: "Tinggi badan",
              value: withUnit(p.heightCm, "cm"),
            },
            {
              icon: "monitor_weight",
              label: "Berat badan",
              value: withUnit(p.weightKg, "kg"),
            },
          ]}
        />
      </Card>

      <EstimateCard body={p} />
      <LogoutButton />
    </Screen>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", gap: Spacing.md },
  name: { color: Colors.text, fontSize: 22, lineHeight: 28, fontWeight: "800" },
  email: { color: Colors.muted, fontSize: 14, lineHeight: 20 },
});
