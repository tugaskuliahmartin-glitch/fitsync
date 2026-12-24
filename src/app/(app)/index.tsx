import { logout } from "@/backend/auth";
import { Body, Button, Card, Heading, Screen } from "@/components/ui";
import { useAuth } from "@/context/auth-context";

/** SEMENTARA (Langkah 2): Beranda asli dan lima menu dibuat di Langkah 4 */
export default function Beranda() {
  const { profile } = useAuth();
  return (
    <Screen center>
      <Heading>Halo, {profile?.fullName}</Heading>
      <Card>
        <Body>Kamu berhasil masuk ke Beranda.</Body>
        <Body muted>{profile?.email}</Body>
        <Body muted>
          Tinggi {profile?.heightCm} cm, berat {profile?.weightKg} kg.
        </Body>
      </Card>
      <Button title="Keluar" variant="outline" onPress={() => logout()} />
    </Screen>
  );
}
