import { restoreReminder } from "@/backend/reminders";
import { Colors } from "@/constants/theme";
import { useAuth } from "@/context/auth-context";
import * as Notifications from "expo-notifications";
import { Tabs, useRouter } from "expo-router";
import { SymbolView, SymbolViewProps } from "expo-symbols";
import { useEffect } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type IconName = Extract<SymbolViewProps["name"], object>["android"];

/** Lima menu utama. name harus sama dengan nama berkas layarnya di folder ini. */
const MENU: { name: string; title: string; icon: IconName }[] = [
  { name: "index", title: "Beranda", icon: "home" },
  { name: "latihan", title: "Latihan", icon: "fitness_center" },
  { name: "lari", title: "Lari", icon: "directions_run" },
  { name: "kalori", title: "Kalori", icon: "restaurant" },
  { name: "profil", title: "Profil", icon: "person" },
];

export default function AppLayout() {
  const { bottom } = useSafeAreaInsets(); // tinggi tombol navigasi HP
  const router = useRouter();
  const uid = useAuth().profile?.uid;
  const tapped = Notifications.useLastNotificationResponse();

  useEffect(() => {
    if (uid) restoreReminder(uid).catch(() => {}); // dicoba lagi saat aplikasi dibuka berikutnya
  }, [uid]);

  // Mengetuk pengingat langsung membuka menu Latihan
  useEffect(() => {
    if (tapped?.notification.request.content.data?.screen !== "latihan") return;
    router.navigate("/latihan");
    Notifications.clearLastNotificationResponseAsync().catch(() => {});
  }, [tapped, router]);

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
