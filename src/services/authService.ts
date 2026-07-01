import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  GoogleAuthProvider,
  onAuthStateChanged,
  updateProfile,
  type User,
} from "firebase/auth";
import { getFirebaseAuth, hasFirebaseConfig } from "./firebase";
import { AppUser } from "@/types";

const DEMO_STORAGE_KEY = "soccer-fantasy-demo-user";

function toAppUser(user: User): AppUser {
  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
  };
}

/**
 * All auth methods below transparently fall back to an in-browser "demo mode"
 * when NEXT_PUBLIC_FIREBASE_* env vars are not configured, so the app is
 * fully explorable (including auth flows) without a live Firebase project.
 * Wire up real credentials in .env.local to use production Firebase Auth.
 */
export const authService = {
  isDemoMode(): boolean {
    return !hasFirebaseConfig();
  },

  async signUp(email: string, password: string, displayName: string): Promise<AppUser> {
    const auth = getFirebaseAuth();
    if (!auth) return demoSignUp(email, displayName);

    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName });
    return toAppUser(cred.user);
  },

  async login(email: string, password: string): Promise<AppUser> {
    const auth = getFirebaseAuth();
    if (!auth) return demoLogin(email);

    const cred = await signInWithEmailAndPassword(auth, email, password);
    return toAppUser(cred.user);
  },

  async loginWithGoogle(): Promise<AppUser> {
    const auth = getFirebaseAuth();
    if (!auth) return demoLogin("demo.manager@soccerfantasy.app", "Demo Manager");

    const provider = new GoogleAuthProvider();
    const cred = await signInWithPopup(auth, provider);
    return toAppUser(cred.user);
  },

  async logout(): Promise<void> {
    const auth = getFirebaseAuth();
    if (!auth) {
      if (typeof window !== "undefined") localStorage.removeItem(DEMO_STORAGE_KEY);
      return;
    }
    await signOut(auth);
  },

  /** Subscribes to auth state; returns an unsubscribe function. Works in both modes. */
  onAuthChange(callback: (user: AppUser | null) => void): () => void {
    const auth = getFirebaseAuth();
    if (!auth) {
      if (typeof window === "undefined") return () => {};
      const stored = localStorage.getItem(DEMO_STORAGE_KEY);
      callback(stored ? JSON.parse(stored) : null);
      const handler = () => {
        const raw = localStorage.getItem(DEMO_STORAGE_KEY);
        callback(raw ? JSON.parse(raw) : null);
      };
      window.addEventListener("storage", handler);
      return () => window.removeEventListener("storage", handler);
    }
    return onAuthStateChanged(auth, (user) => callback(user ? toAppUser(user) : null));
  },
};

function demoSignUp(email: string, displayName: string): AppUser {
  const user: AppUser = {
    uid: `demo-${Date.now()}`,
    email,
    displayName,
    photoURL: null,
  };
  if (typeof window !== "undefined") {
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(user));
  }
  return user;
}

function demoLogin(email: string, displayName?: string): AppUser {
  if (typeof window !== "undefined") {
    const existing = localStorage.getItem(DEMO_STORAGE_KEY);
    if (existing) {
      const parsed: AppUser = JSON.parse(existing);
      if (parsed.email === email) return parsed;
    }
  }
  return demoSignUp(email, displayName ?? email.split("@")[0]);
}
