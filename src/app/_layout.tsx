import { logout } from "@/backend/auth";
import { Body, Button, Heading, Notice, Screen } from "@/components/ui";
import { Colors } from "@/constants/theme";
import { AuthProvider, useAuth } from "@/context/auth-context";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";

SplashScreen.preventAutoHideAsync();

function Gate() {
  const { status, error, reload } = useAuth();

  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  if (status === "loading") {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: Colors.bg,
        }}
      >
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (status === "error") {
    return (
      <Screen center>
        <Heading>Data tidak dapat dimuat</Heading>
        <Notice>{error}</Notice>
        <Body muted>
          Data Anda aman. Periksa koneksi internet lalu coba lagi.
        </Body>
        <Button title="Coba lagi" onPress={() => reload(false)} />
        <Button title="Keluar" variant="outline" onPress={() => logout()} />
      </Screen>
    );
  }

  // Setiap grup layar hanya bisa dibuka pada status yang sesuai
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Colors.bg },
      }}
    >
      <Stack.Protected guard={status === "signedOut"}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected guard={status === "needsProfile"}>
        <Stack.Screen name="data-diri" />
      </Stack.Protected>
      <Stack.Protected guard={status === "ready"}>
        <Stack.Screen name="(app)" />
        <Stack.Screen name="edit-profil" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <Gate />
    </AuthProvider>
  );
}
