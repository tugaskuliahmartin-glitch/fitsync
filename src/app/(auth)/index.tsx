import { login } from "@/backend/auth";
import { describeError } from "@/backend/errors";
import {
  Body,
  Button,
  Field,
  LinkText,
  Notice,
  Screen,
  Title,
} from "@/components/ui";
import { Colors } from "@/constants/theme";
import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

/** Tampilan awal aplikasi: login, dengan pilihan registrasi */
export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onLogin() {
    if (!email.includes("@"))
      return setError("Masukkan alamat email yang valid.");
    if (!password) return setError("Kata sandi belum diisi.");
    setBusy(true);
    setError("");
    try {
      await login(email, password);
      // Berhasil: penjaga di _layout.tsx otomatis membuka formulir (pengguna baru) atau Beranda (pengguna lama)
    } catch (e) {
      setError(describeError(e));
      setBusy(false);
    }
  }

  return (
    <Screen center>
      <View style={{ gap: 6, marginBottom: 8 }}>
        <View
          style={{
            width: 56,
            height: 6,
            borderRadius: 3,
            backgroundColor: Colors.accent,
          }}
        />
        <Title>FitSync</Title>
        <Body muted>Masuk untuk melanjutkan program latihan dan targetmu.</Body>
      </View>
      {error ? <Notice>{error}</Notice> : null}
      <Field
        label="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoComplete="email"
        placeholder="nama@email.com"
      />
      <Field
        label="Kata sandi"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="password"
        placeholder="Kata sandi"
      />
      <Button title="Masuk" onPress={onLogin} busy={busy} />
      <View
        style={{
          flexDirection: "row",
          justifyContent: "center",
          gap: 6,
          marginTop: 4,
        }}
      >
        <Body muted>Belum punya akun?</Body>
        <LinkText onPress={() => router.push("/register")}>Daftar</LinkText>
      </View>
    </Screen>
  );
}
