import { FORMATION_LAYOUT, Formation, Position, SquadSlot } from "@/types";

/**
 * Builds the empty 15-slot squad template for a given formation:
 * 1 GK + defensive/mid/forward starters (per formation) + bench slots,
 * always totalling 11 starters and 4 bench spots.
 */
export function buildEmptySquad(formation: Formation): SquadSlot[] {
  const layout = FORMATION_LAYOUT[formation];
  const slots: SquadSlot[] = [];

  slots.push({ slotId: "start-GK-1", position: "GK", playerId: null });

  (["DEF", "MID", "FWD"] as const).forEach((pos) => {
    for (let i = 1; i <= layout[pos]; i++) {
      slots.push({ slotId: `start-${pos}-${i}`, position: pos, playerId: null });
    }
  });

  for (let i = 1; i <= 4; i++) {
    slots.push({ slotId: `bench-${i}`, position: "BENCH", playerId: null });
  }

  return slots;
}

/**
 * Re-templates an existing squad to a new formation, preserving already-assigned
 * players where a matching slot still exists and pushing the rest to the bench.
 */
export function remapSquadToFormation(
  currentSlots: SquadSlot[],
  newFormation: Formation
): SquadSlot[] {
  const assignedPlayers = currentSlots
    .filter((s) => s.playerId !== null)
    .map((s) => ({ playerId: s.playerId as string, position: s.position }));

  const newSlots = buildEmptySquad(newFormation);
  const benchOverflow: string[] = [];

  // First pass: try to seat each previously-starting player into a matching new slot.
  for (const { playerId, position } of assignedPlayers) {
    const target = newSlots.find((s) => s.position === position && s.playerId === null);
    if (target) {
      target.playerId = playerId;
    } else {
      benchOverflow.push(playerId);
    }
  }

  // Second pass: overflow players go to any open bench slot.
  for (const playerId of benchOverflow) {
    const benchSlot = newSlots.find((s) => s.position === "BENCH" && s.playerId === null);
    if (benchSlot) benchSlot.playerId = playerId;
  }

  return newSlots;
}

export function positionLabel(position: Position | "BENCH"): string {
  switch (position) {
    case "GK":
      return "Goalkeeper";
    case "DEF":
      return "Defender";
    case "MID":
      return "Midfielder";
    case "FWD":
      return "Forward";
    default:
      return "Bench";
  }
}

/** Pixel-percentage coordinates for each slot on the pitch, keyed by slotId, per formation. */
export function pitchCoordinates(formation: Formation): Record<string, { x: number; y: number }> {
  const coords: Record<string, { x: number; y: number }> = {
    "start-GK-1": { x: 50, y: 90 },
  };

  const spread = (count: number, y: number, prefix: string) => {
    for (let i = 1; i <= count; i++) {
      const x = (100 / (count + 1)) * i;
      coords[`${prefix}-${i}`] = { x, y };
    }
  };

  const layout = FORMATION_LAYOUT[formation];
  spread(layout.DEF, 70, "start-DEF");
  spread(layout.MID, 45, "start-MID");
  spread(layout.FWD, 18, "start-FWD");

  return coords;
}
