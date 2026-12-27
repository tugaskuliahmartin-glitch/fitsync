import { logout } from "@/backend/auth";
import { Body, Button, Heading } from "@/components/ui";
import { Colors, Radius, Spacing } from "@/constants/theme";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/** Tombol Keluar beserta lembar konfirmasi, agar tidak keluar karena salah sentuh */
export function LogoutButton() {
  const { bottom } = useSafeAreaInsets();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);

  async function leave() {
    setBusy(true);
    // Setelah berhasil, penjaga di _layout.tsx langsung membuka layar login
    await logout().catch(() => {
      setBusy(false);
      setAsking(false);
    });
  }

  return (
    <>
      <Pressable
        onPress={() => setAsking(true)}
        accessibilityRole="button"
        accessibilityLabel="Keluar"
        style={({ pressed }) => [s.button, pressed && { opacity: 0.8 }]}
      >
        <View style={s.icon}>
          <SymbolView
            name={{ android: "logout", web: "logout" }}
            tintColor={Colors.onPrimary}
            size={20}
          />
        </View>
        <Text style={s.text}>Keluar</Text>
        <SymbolView
          name={{ android: "chevron_right", web: "chevron_right" }}
          tintColor={Colors.danger}
          size={24}
        />
      </Pressable>

      <Modal
        visible={asking}
        transparent
        animationType="fade"
        statusBarTranslucent
        navigationBarTranslucent
        onRequestClose={() => setAsking(false)}
      >
        <Pressable
          style={s.shade}
          onPress={() => setAsking(false)}
          accessibilityLabel="Tutup"
        />
        <View style={[s.sheet, { paddingBottom: Spacing.lg + bottom }]}>
          <View style={s.handle} />
          <Heading>Keluar dari akun?</Heading>
          <Body muted>
            Catatanmu tetap tersimpan dan muncul lagi saat kamu masuk. Pengingat
            latihan di HP ini berhenti sampai kamu masuk kembali.
          </Body>
          <Pressable
            onPress={leave}
            disabled={busy}
            accessibilityRole="button"
            style={({ pressed }) => [s.leave, pressed && { opacity: 0.85 }]}
          >
            {busy ? (
              <ActivityIndicator color={Colors.onPrimary} />
            ) : (
              <Text style={s.leaveText}>Ya, keluar</Text>
            )}
          </Pressable>
          <Button
            title="Batal"
            variant="outline"
            onPress={() => setAsking(false)}
          />
        </View>
      </Modal>
    </>
  );
}

const s = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 64,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius,
    backgroundColor: Colors.dangerSoft,
  },
  icon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.danger,
  },
  text: { flex: 1, color: Colors.danger, fontSize: 17, fontWeight: "700" },
  shade: { flex: 1, backgroundColor: "rgba(31,42,55,0.45)" },
  sheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -24,
    paddingHorizontal: Spacing.lg,
    paddingTop: 12,
    gap: 12,
  },
  handle: {
    alignSelf: "center",
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: Colors.border,
    marginBottom: Spacing.sm,
  },
  leave: {
    minHeight: 50,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.danger,
  },
  leaveText: { color: Colors.onPrimary, fontSize: 16, fontWeight: "700" },
});
