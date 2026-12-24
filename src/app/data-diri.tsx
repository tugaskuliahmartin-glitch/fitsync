import { logout } from "@/backend/auth";
import { describeError } from "@/backend/errors";
import { saveProfile } from "@/backend/profile";
import { Body, Button, Card, Heading, Notice, Screen } from "@/components/ui";
import { useAuth } from "@/context/auth-context";
import { useState } from "react";

/** SEMENTARA (Langkah 2): formulir asli dibuat di Langkah 3. Tombol uji ini membuktikan alur pengguna baru ke Beranda. */
export default function DataDiri() {
  const { user, reload } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function simpanContoh() {
    if (!user) return;
    setBusy(true);
    setError("");
    try {
      await saveProfile({
        uid: user.uid,
        email: user.email ?? "",
        fullName: "Pengguna Contoh",
        birthPlace: "Medan",
        birthDate: "2006-06-15",
        address: "Jl. Contoh No. 1",
        phone: "0800000000",
        sex: "male",
        heightCm: 170,
        weightKg: 70,
        activity: "moderate",
        goal: "bulking",
        stage: "athletic",
      });
      await reload(); // status berpindah ke ready, penjaga membuka Beranda
    } catch (e) {
      setError(describeError(e));
      setBusy(false);
    }
  }

  return (
    <Screen center>
      <Heading>Lengkapi data dirimu</Heading>
      <Card>
        <Body>Akun {user?.email} baru dibuat.</Body>
        <Body muted>
          Formulir data diri yang sebenarnya dibuat di Langkah 3. Untuk
          sekarang, uji alurnya dengan data contoh.
        </Body>
      </Card>
      {error ? <Notice>{error}</Notice> : null}
      <Button
        title="Simpan data contoh (uji alur)"
        onPress={simpanContoh}
        busy={busy}
      />
      <Button title="Keluar" variant="outline" onPress={() => logout()} />
    </Screen>
  );
}
