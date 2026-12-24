// Palet FitSync: latar krem, biru utama, cyan sebagai aksen
export const Colors = {
  bg: "#F0EFE0", // warna dasar
  primary: "#4688BD", // warna utama
  accent: "#83D7EA", // warna pendukung
  primaryDark: "#2F6A9A", // turunan biru utama untuk teks tautan (kontras 5:1 di atas latar)
  accentSoft: "#DDF3F9", // turunan cyan yang sangat muda untuk latar lembut
  surface: "#FFFFFF", // kartu dan kolom isian
  text: "#1F2A37",
  muted: "#5B6B7B",
  border: "#D9D6C3",
  danger: "#B42318",
  dangerSoft: "#FDECEA",
  onPrimary: "#FFFFFF",
} as const;

export const Spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;
export const Radius = 14;
