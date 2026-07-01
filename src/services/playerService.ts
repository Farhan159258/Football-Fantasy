import { players as mockPlayers } from "@/data/players";
import { Player } from "@/types";

/**
 * In production, this would query the Firestore `players` collection
 * (seeded once via `firebase/seedPlayers.ts`). For this showcase build we
 * read from the bundled mock dataset directly so the app is instantly
 * explorable without running a seed script first.
 */
export const playerService = {
  async getAllPlayers(): Promise<Player[]> {
    return mockPlayers;
  },

  async getPlayerById(id: string): Promise<Player | undefined> {
    return mockPlayers.find((p) => p.id === id);
  },

  getPlayerMap(): Map<string, Player> {
    return new Map(mockPlayers.map((p) => [p.id, p]));
  },

  getUniqueClubs(): string[] {
    return Array.from(new Set(mockPlayers.map((p) => p.club))).sort();
  },

  getUniqueNationalities(): string[] {
    return Array.from(new Set(mockPlayers.map((p) => p.nationality))).sort();
  },
};
