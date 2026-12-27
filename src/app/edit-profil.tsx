import { saveProfile } from "@/backend/profile";
import { Avatar } from "@/components/avatar";
import { ProfileForm } from "@/components/profile-form";
import { Body, Heading, LinkText, Notice, Screen } from "@/components/ui";
import { Colors, Spacing } from "@/constants/theme";
import { useAuth } from "@/context/auth-context";
import { pickPhoto } from "@/lib/photo";
import { toInput } from "@/lib/profile-input";
import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

/** Satu-satunya tempat mengubah foto, data diri, dan target. Dibuka dari menu Profil. */
export default function EditProfil() {
  const { profile, reload } = useAuth();
  const router = useRouter();
  const [photo, setPhoto] = useState(profile?.photo ?? "");
  const [failure, setFailure] = useState("");
  if (!profile) return null;

  async function choose() {
    setFailure("");
    try {
      const chosen = await pickPhoto();
      if (chosen) setPhoto(chosen);
    } catch {
      setFailure("Foto tidak bisa dibuka. Coba pilih foto lain.");
    }
  }

  return (
    <Screen>
      <View style={s.top}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Kembali"
          style={s.back}
        >
          <SymbolView
            name={{ android: "arrow_back", web: "arrow_back" }}
            tintColor={Colors.text}
            size={24}
          />
        </Pressable>
        <Heading>Edit profil</Heading>
      </View>

      <View style={s.photo}>
        <Avatar photo={photo} name={profile.fullName} size={112} />
        <View style={s.links}>
          <LinkText onPress={choose}>
            {photo ? "Ganti foto" : "Pilih foto"}
          </LinkText>
          {photo ? (
            <LinkText onPress={() => setPhoto("")}>Hapus foto</LinkText>
          ) : null}
        </View>
        {failure ? <Notice>{failure}</Notice> : null}
      </View>

      <ProfileForm
        initial={toInput(profile)}
        submitTitle="Simpan perubahan"
        onSubmit={async (data) => {
          await saveProfile({
            ...data,
            photo,
            uid: profile.uid,
            email: profile.email,
          });
          await reload();
          router.back();
        }}
      />
      <Body muted>Perubahan baru berlaku setelah disimpan.</Body>
    </Screen>
  );
}

const s = StyleSheet.create({
  top: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
  back: {
    width: 48,
    height: 48,
    marginLeft: -12,
    alignItems: "center",
    justifyContent: "center",
  },
  photo: { alignItems: "center", gap: 12 },
  links: { flexDirection: "row", gap: Spacing.lg },
});
