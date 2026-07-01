"use client";

import { Player, SquadSlot } from "@/types";
import { PlayerSlot } from "./PlayerSlot";

interface BenchListProps {
  squad: SquadSlot[];
  playerMap: Map<string, Player>;
  onRemove: (slotId: string) => void;
}

export function BenchList({ squad, playerMap, onRemove }: BenchListProps) {
  const benchSlots = squad.filter((s) => s.position === "BENCH");

  return (
    <div className="flex gap-3 overflow-x-auto rounded-2xl border border-border bg-surface p-4">
      {benchSlots.map((slot) => (
        <PlayerSlot
          key={slot.slotId}
          slot={slot}
          player={slot.playerId ? playerMap.get(slot.playerId) : undefined}
          onRemove={onRemove}
          variant="bench"
        />
      ))}
    </div>
  );
}
