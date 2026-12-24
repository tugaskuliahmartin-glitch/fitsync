import { logout } from "@/backend/auth";
import { saveProfile } from "@/backend/profile";
import { ProfileForm } from "@/components/profile-form";
import { Body, Button, Heading, Screen } from "@/components/ui";
import { useAuth } from "@/context/auth-context";

/** Formulir wajib untuk pengguna baru. Setelah tersimpan, penjaga di _layout.tsx membuka Beranda. */
export default function DataDiri() {
  const { user, reload } = useAuth();
  return (
    <Screen>
      <Heading>Lengkapi data dirimu</Heading>
      <Body muted>
        Data ini dipakai untuk menghitung kebutuhan tubuhmu dan hanya bisa
        dibuka dari akunmu. Kamu bisa mengubahnya nanti di menu Profil.
      </Body>
      <ProfileForm
        submitTitle="Simpan dan lanjutkan"
        onSubmit={async (data) => {
          if (!user) return;
          await saveProfile({
            ...data,
            uid: user.uid,
            email: user.email ?? "",
          });
          await reload(); // status berpindah ke ready, Beranda terbuka
        }}
      />
      <Button title="Keluar" variant="outline" onPress={() => logout()} />
    </Screen>
  );
}
