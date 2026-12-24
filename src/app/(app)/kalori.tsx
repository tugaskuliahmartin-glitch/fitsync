import { Body, Card, Heading, Screen } from "@/components/ui";

/** SEMENTARA (Langkah 4): isi menu ini dibuat di Langkah 6 */
export default function Kalori() {
  return (
    <Screen tab>
      <Heading>Kebutuhan kalori</Heading>
      <Card>
        <Body>Catatan makanan dan sisa kalori harianmu.</Body>
        <Body muted>Menu ini sedang disiapkan.</Body>
      </Card>
    </Screen>
  );
}
