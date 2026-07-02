// ---------------------------------------------------------------------------
// Domain types shared across the app (Redux slices, components, services).
// ---------------------------------------------------------------------------

export type Position = "GK" | "DEF" | "MID" | "FWD";

export interface Player {
  id: string;
  name: string;
  club: string;
  position: Position;
  nationality: string;
  age: number;
  rating: number; // 0-99 overall
  price: number; // in millions
  photoUrl: string;
  goals: number;
  assists: number;
  appearances: number;
}

export type Formation = "4-3-3" | "4-4-2" | "3-5-2" | "4-2-3-1";

/** Maps each formation to how many outfield players occupy each position line. */
export const FORMATION_LAYOUT: Record<Formation, { DEF: number; MID: number; FWD: number }> = {
  "4-3-3": { DEF: 4, MID: 3, FWD: 3 },
  "4-4-2": { DEF: 4, MID: 4, FWD: 2 },
  "3-5-2": { DEF: 3, MID: 5, FWD: 2 },
  "4-2-3-1": { DEF: 4, MID: 5, FWD: 1 }, // 2 CDM + 3 CAM collapsed onto the MID line
};

/** A single slot in the starting XI or bench, which may or may not hold a player. */
export interface SquadSlot {
  slotId: string; // stable id, e.g. "start-DEF-1" or "bench-4"
  position: Position | "BENCH";
  playerId: string | null;
}

export interface Team {
  id: string;
  ownerId: string;
  name: string;
  logoSeed: string; // used to deterministically generate an avatar
  formation: Formation;
  budget: number; // remaining budget in millions
  totalBudget: number; // starting budget in millions
  squad: SquadSlot[]; // 11 starters + 4 bench = 15 total
  favorites: string[]; // player ids
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  userId: string;
  teamId: string;
  playerId: string;
  playerName: string;
  type: "BUY" | "SELL";
  price: number;
  timestamp: string;
}

export interface AppUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

export interface PlayerFilters {
  search: string;
  club: string | "ALL";
  position: Position | "ALL";
  nationality: string | "ALL";
  minRating: number;
  maxPrice: number;
  sortBy: "price-asc" | "price-desc" | "rating-desc" | "rating-asc" | "name-asc";
}

// Squad rule constants, referenced by lib/squadRules.ts
export const MAX_SQUAD_SIZE = 15;
export const MAX_PER_CLUB = 3;
export const STARTING_BUDGET = 700.0; // millions (€)
export const STARTING_XI_SIZE = 11;
export const BENCH_SIZE = 4;