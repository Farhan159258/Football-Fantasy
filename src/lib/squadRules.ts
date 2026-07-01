import { MAX_PER_CLUB, MAX_SQUAD_SIZE, Player, SquadSlot, Team } from "@/types";

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Runs all squad rules against a team + the player lookup map. Used before
 * allowing a save, and surfaced live in the team builder UI.
 */
export function validateSquad(team: Team, playerMap: Map<string, Player>): ValidationResult {
  const errors: string[] = [];
  const filledSlots = team.squad.filter((s) => s.playerId !== null);

  if (filledSlots.length > MAX_SQUAD_SIZE) {
    errors.push(`Squad exceeds the maximum of ${MAX_SQUAD_SIZE} players.`);
  }

  if (team.budget < 0) {
    errors.push(`Squad value exceeds your budget by £${Math.abs(team.budget).toFixed(1)}m.`);
  }

  const clubCounts = new Map<string, number>();
  for (const slot of filledSlots) {
    const player = playerMap.get(slot.playerId as string);
    if (!player) continue;
    clubCounts.set(player.club, (clubCounts.get(player.club) ?? 0) + 1);
  }
  for (const [club, count] of clubCounts.entries()) {
    if (count > MAX_PER_CLUB) {
      errors.push(`Too many players from ${club} (${count}/${MAX_PER_CLUB} max).`);
    }
  }

  // Position validation: each starting slot's occupant must match the slot's required position.
  for (const slot of team.squad) {
    if (slot.position === "BENCH" || !slot.playerId) continue;
    const player = playerMap.get(slot.playerId);
    if (player && player.position !== slot.position) {
      errors.push(`${player.name} is a ${player.position} but is placed at ${slot.position}.`);
    }
  }

  const startingCount = team.squad.filter(
    (s) => s.position !== "BENCH" && s.playerId !== null
  ).length;
  const startingTotal = team.squad.filter((s) => s.position !== "BENCH").length;
  if (startingCount < startingTotal) {
    errors.push(`Starting XI incomplete: ${startingCount}/${startingTotal} positions filled.`);
  }

  return { valid: errors.length === 0, errors };
}

export function canAddPlayerToClub(
  squad: SquadSlot[],
  playerMap: Map<string, Player>,
  club: string
): boolean {
  const count = squad.filter((s) => {
    if (!s.playerId) return false;
    const p = playerMap.get(s.playerId);
    return p?.club === club;
  }).length;
  return count < MAX_PER_CLUB;
}

export function squadSize(squad: SquadSlot[]): number {
  return squad.filter((s) => s.playerId !== null).length;
}

export function isSquadFull(squad: SquadSlot[]): boolean {
  return squadSize(squad) >= MAX_SQUAD_SIZE;
}

export function calculateSquadValue(squad: SquadSlot[], playerMap: Map<string, Player>): number {
  return squad.reduce((sum, slot) => {
    if (!slot.playerId) return sum;
    const p = playerMap.get(slot.playerId);
    return sum + (p?.price ?? 0);
  }, 0);
}

export function calculateAverageRating(squad: SquadSlot[], playerMap: Map<string, Player>): number {
  const rated = squad
    .filter((s) => s.playerId !== null)
    .map((s) => playerMap.get(s.playerId as string)?.rating)
    .filter((r): r is number => typeof r === "number");
  if (rated.length === 0) return 0;
  return Math.round((rated.reduce((a, b) => a + b, 0) / rated.length) * 10) / 10;
}
