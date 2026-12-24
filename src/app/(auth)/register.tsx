import { register } from "@/backend/auth";
import { describeError } from "@/backend/errors";
import {
  Body,
  Button,
  Field,
  Heading,
  LinkText,
  Notice,
  Screen,
} from "@/components/ui";
import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onRegister() {
    if (!email.includes("@"))
      return setError("Masukkan alamat email yang valid.");
    if (password.length < 6) return setError("Kata sandi minimal 6 karakter.");
    if (password !== confirm)
      return setError("Konfirmasi kata sandi tidak sama.");
    setBusy(true);
    setError("");
    try {
      await register(email, password);
      // Berhasil: pengguna otomatis masuk dan diarahkan ke formulir data diri
    } catch (e) {
      setError(describeError(e));
      setBusy(false);
    }
  }

  return (
    <Screen center>
      <View style={{ gap: 6, marginBottom: 8 }}>
        <Heading>Buat akun baru</Heading>
        <Body muted>
          Setelah mendaftar, kamu akan mengisi data diri dan kebutuhan tubuh.
        </Body>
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
        label="Kata sandi (minimal 6 karakter)"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        placeholder="Kata sandi"
      />
      <Field
        label="Ulangi kata sandi"
        value={confirm}
        onChangeText={setConfirm}
        secureTextEntry
        placeholder="Ulangi kata sandi"
      />
      <Button title="Daftar" onPress={onRegister} busy={busy} />
      <View
        style={{
          flexDirection: "row",
          justifyContent: "center",
          gap: 6,
          marginTop: 4,
        }}
      >
        <Body muted>Sudah punya akun?</Body>
        <LinkText onPress={() => router.back()}>Masuk</LinkText>
      </View>
    </Screen>
  );
}
