import { watchAuth } from "@/backend/auth";
import { describeError } from "@/backend/errors";
import { getProfile, isProfileComplete } from "@/backend/profile";
import type { Profile } from "@/backend/types";
import type { User } from "firebase/auth";
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

/**
 * loading      : sedang memeriksa sesi login atau membaca profil
 * signedOut    : belum login          -> layar login dan registrasi
 * needsProfile : sudah login, belum mengisi formulir data diri -> formulir
 * ready        : sudah login dan profil lengkap               -> beranda
 * error        : gagal membaca profil (jaringan atau aturan)  -> layar galat
 */
export type Status =
  | "loading"
  | "signedOut"
  | "needsProfile"
  | "ready"
  | "error";

type AuthState = {
  status: Status;
  user: User | null;
  profile: Profile | null;
  error: string;
  reload: (silent?: boolean) => Promise<void>;
};
const Ctx = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>("loading");
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState("");
  const userRef = useRef<User | null>(null);

  const load = useCallback(async (u: User, silent: boolean) => {
    if (!silent) setStatus("loading");
    try {
      const p = await getProfile(u.uid);
      setProfile(p);
      setStatus(isProfileComplete(p) ? "ready" : "needsProfile");
    } catch (e) {
      console.warn(
        "Gagal membaca profil:",
        (e as { code?: string })?.code ?? e,
      );
      setError(describeError(e));
      setStatus("error");
    }
  }, []);

  useEffect(
    () =>
      watchAuth((u) => {
        userRef.current = u;
        setUser(u);
        if (!u) {
          setProfile(null);
          setError("");
          setStatus("signedOut");
          return;
        }
        load(u, false);
      }),
    [load],
  );

  /** Dipanggil setelah profil disimpan: baca ulang agar status berpindah ke ready */
  const reload = useCallback(
    async (silent = true) => {
      if (userRef.current) await load(userRef.current, silent);
    },
    [load],
  );

  const value = useMemo(
    () => ({ status, user, profile, error, reload }),
    [status, user, profile, error, reload],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAuth harus dipakai di dalam AuthProvider");
  return v;
}
