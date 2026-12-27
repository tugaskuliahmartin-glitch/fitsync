import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  User,
} from "firebase/auth";
import { auth } from "./firebase";
import { clearReminders } from "./reminders";

export const register = async (email: string, password: string) =>
  (await createUserWithEmailAndPassword(auth, email.trim(), password)).user;

export const login = async (email: string, password: string) =>
  (await signInWithEmailAndPassword(auth, email.trim(), password)).user;

export async function logout() {
  await clearReminders().catch(() => {}); // alarm milik akun ini ikut dimatikan
  await signOut(auth);
}

export const watchAuth = (callback: (user: User | null) => void) =>
  onAuthStateChanged(auth, callback);
