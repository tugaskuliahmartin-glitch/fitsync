import { Colors } from "@/constants/theme";
import { Tabs } from "expo-router";
import { SymbolView, SymbolViewProps } from "expo-symbols";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type IconName = Extract<SymbolViewProps["name"], object>["android"];

/** Lima menu utama. name harus sama dengan nama berkas layarnya di folder ini. */
const MENU: { name: string; title: string; icon: IconName }[] = [
  { name: "index", title: "Beranda", icon: "home" },
  { name: "latihan", title: "Latihan", icon: "fitness_center" },
  { name: "lari", title: "Lari & Jalan", icon: "directions_run" },
  { name: "kalori", title: "Kalori", icon: "restaurant" },
  { name: "profil", title: "Profil", icon: "person" },
];

export default function AppLayout() {
  const { bottom } = useSafeAreaInsets(); // tinggi tombol navigasi HP
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: Colors.bg },
        tabBarActiveTintColor: Colors.primaryDark,
        tabBarInactiveTintColor: Colors.muted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
        tabBarStyle: {
          height: 62 + bottom,
          paddingTop: 4,
          paddingBottom: 6 + bottom,
          backgroundColor: Colors.surface,
          borderTopColor: Colors.border,
        },
      }}
    >
      {MENU.map((m) => (
        <Tabs.Screen
          key={m.name}
          name={m.name}
          options={{
            title: m.title,
            tabBarIcon: ({ color, size }) => (
              <SymbolView
                name={{ android: m.icon, web: m.icon }}
                tintColor={color}
                size={size}
              />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
