import { logout } from "@/backend/auth";
import { saveProfile } from "@/backend/profile";
import { ProfileForm } from "@/components/profile-form";
import { Body, Button, Heading, Notice, Screen } from "@/components/ui";
import { useAuth } from "@/context/auth-context";
import { toInput } from "@/lib/profile-input";
import { useState } from "react";
import { View } from "react-native";

/** Menu Profil: mengubah data diri dan keluar akun */
export default function Profil() {
  const { profile, reload } = useAuth();
  const [saved, setSaved] = useState(false);
  if (!profile) return null;

  return (
    <Screen tab>
      <View>
        <Heading>Profil</Heading>
        <Body muted>{profile.email}</Body>
      </View>
      {/* key membuat formulir dimuat ulang bila berat badan baru saja dicatat dari Beranda */}
      <ProfileForm
        key={profile.weightKg}
        initial={toInput(profile)}
        submitTitle="Simpan perubahan"
        onSubmit={async (data) => {
          setSaved(false);
          await saveProfile({
            ...data,
            uid: profile.uid,
            email: profile.email,
          });
          await reload();
          setSaved(true);
        }}
      />
      {saved ? <Notice tone="info">Perubahan tersimpan.</Notice> : null}
      <Button title="Keluar" variant="outline" onPress={() => logout()} />
    </Screen>
  );
}
