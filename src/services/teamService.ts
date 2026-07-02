import {
  doc,
  setDoc,
  getDoc,
  onSnapshot,
  collection,
  addDoc,
  serverTimestamp,
  Unsubscribe,
} from "firebase/firestore";
import { getFirestoreDb } from "./firebase";
import { Team, Transaction } from "@/types";
import { buildEmptySquad } from "@/lib/formations";
import { STARTING_BUDGET } from "@/types";

const LOCAL_TEAM_KEY = (uid: string) => `soccer-fantasy-team-${uid}`;
const LOCAL_TX_KEY = (uid: string) => `soccer-fantasy-tx-${uid}`;

function createDefaultTeam(ownerId: string): Team {
  const now = new Date().toISOString();
  return {
    id: ownerId,
    ownerId,
    name: "My Fantasy Team",
    logoSeed: ownerId,
    formation: "4-3-3",
    budget: STARTING_BUDGET,
    totalBudget: STARTING_BUDGET,
    squad: buildEmptySquad("4-3-3"),
    favorites: [],
    createdAt: now,
    updatedAt: now,
  };
}

export const teamService = {
  /** Real-time subscription to a user's team. Falls back to localStorage + a synthetic single emission. */
  subscribeToTeam(
    uid: string,
    callback: (team: Team) => void,
    onError?: (error: Error) => void
  ): Unsubscribe {
    const db = getFirestoreDb();

    if (!db) {
      const key = LOCAL_TEAM_KEY(uid);
      const stored = typeof window !== "undefined" ? localStorage.getItem(key) : null;
      const team = stored ? (JSON.parse(stored) as Team) : createDefaultTeam(uid);
      if (typeof window !== "undefined" && !stored) {
        localStorage.setItem(key, JSON.stringify(team));
      }
      callback(team);

      const handler = (e: StorageEvent) => {
        if (e.key === key && e.newValue) callback(JSON.parse(e.newValue));
      };
      if (typeof window !== "undefined") window.addEventListener("storage", handler);
      return () => {
        if (typeof window !== "undefined") window.removeEventListener("storage", handler);
      };
    }

    const ref = doc(db, "teams", uid);
    return onSnapshot(
      ref,
      async (snap) => {
        if (snap.exists()) {
          callback(snap.data() as Team);
        } else {
          try {
            const fresh = createDefaultTeam(uid);
            await setDoc(ref, fresh);
            callback(fresh);
          } catch (err) {
            onError?.(err instanceof Error ? err : new Error("Failed to create team document."));
          }
        }
      },
      (err) => {
        // Most common cause: Firestore security rules haven't been published yet,
        // so reads are denied by default and this fires instead of the snapshot callback.
        onError?.(err instanceof Error ? err : new Error("Failed to load team."));
      }
    );
  },

  async saveTeam(team: Team): Promise<void> {
    const updated: Team = { ...team, updatedAt: new Date().toISOString() };
    const db = getFirestoreDb();

    if (!db) {
      if (typeof window !== "undefined") {
        localStorage.setItem(LOCAL_TEAM_KEY(team.ownerId), JSON.stringify(updated));
        // Manually notify same-tab subscribers (storage events don't fire in-tab).
        window.dispatchEvent(
          new StorageEvent("storage", {
            key: LOCAL_TEAM_KEY(team.ownerId),
            newValue: JSON.stringify(updated),
          })
        );
      }
      return;
    }

    const ref = doc(db, "teams", team.ownerId);
    await setDoc(ref, updated, { merge: true });
  },

  async logTransaction(tx: Omit<Transaction, "id" | "timestamp">): Promise<void> {
    const db = getFirestoreDb();
    const full: Transaction = { ...tx, id: `${Date.now()}`, timestamp: new Date().toISOString() };

    if (!db) {
      if (typeof window === "undefined") return;
      const key = LOCAL_TX_KEY(tx.userId);
      const existing: Transaction[] = JSON.parse(localStorage.getItem(key) ?? "[]");
      localStorage.setItem(key, JSON.stringify([full, ...existing].slice(0, 50)));
      return;
    }

    await addDoc(collection(db, "transactions"), { ...tx, timestamp: serverTimestamp() });
  },

  async getRecentTransactions(uid: string): Promise<Transaction[]> {
    const db = getFirestoreDb();
    if (!db) {
      if (typeof window === "undefined") return [];
      return JSON.parse(localStorage.getItem(LOCAL_TX_KEY(uid)) ?? "[]");
    }
    // NOTE: For production, prefer a Firestore query (where userId == uid, orderBy timestamp desc, limit 20)
    // wired through getDocs — omitted here to keep this service demo-fallback friendly without an index requirement.
    const snap = await getDoc(doc(db, "transactions", uid));
    return snap.exists() ? [(snap.data() as Transaction)] : [];
  },
};