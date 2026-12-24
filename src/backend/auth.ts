import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  User,
} from "firebase/auth";
import { auth } from "./firebase";

export const register = async (email: string, password: string) =>
  (await createUserWithEmailAndPassword(auth, email.trim(), password)).user;

export const login = async (email: string, password: string) =>
  (await signInWithEmailAndPassword(auth, email.trim(), password)).user;

export const logout = () => signOut(auth);

export const watchAuth = (callback: (user: User | null) => void) =>
  onAuthStateChanged(auth, callback);
