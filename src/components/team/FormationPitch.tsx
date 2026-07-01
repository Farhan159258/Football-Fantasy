"use client";

import { Player, SquadSlot, Formation } from "@/types";
import { pitchCoordinates } from "@/lib/formations";
import { PlayerSlot } from "./PlayerSlot";

interface FormationPitchProps {
  formation: Formation;
  squad: SquadSlot[];
  playerMap: Map<string, Player>;
  onRemove: (slotId: string) => void;
}

export function FormationPitch({ formation, squad, playerMap, onRemove }: FormationPitchProps) {
  const coords = pitchCoordinates(formation);
  const startingSlots = squad.filter((s) => s.position !== "BENCH");

  return (
    <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl border border-border bg-[#0F1513] shadow-card sm:aspect-[4/5]">
      <PitchMarkings />
      {startingSlots.map((slot) => {
        const coord = coords[slot.slotId];
        if (!coord) return null;
        return (
          <div
            key={slot.slotId}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${coord.x}%`, top: `${coord.y}%` }}
          >
            <PlayerSlot
              slot={slot}
              player={slot.playerId ? playerMap.get(slot.playerId) : undefined}
              onRemove={onRemove}
            />
          </div>
        );
      })}
    </div>
  );
}

function PitchMarkings() {
  return (
    <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
      <rect x="0" y="0" width="100" height="100" fill="#0F1513" />
      <rect x="3" y="3" width="94" height="94" fill="none" stroke="#232D2F" strokeWidth="0.4" />
      <line x1="3" y1="50" x2="97" y2="50" stroke="#232D2F" strokeWidth="0.4" />
      <circle cx="50" cy="50" r="9" fill="none" stroke="#232D2F" strokeWidth="0.4" />
      <circle cx="50" cy="50" r="0.6" fill="#232D2F" />
      <rect x="25" y="3" width="50" height="12" fill="none" stroke="#232D2F" strokeWidth="0.4" />
      <rect x="38" y="3" width="24" height="5" fill="none" stroke="#232D2F" strokeWidth="0.4" />
      <rect x="25" y="85" width="50" height="12" fill="none" stroke="#232D2F" strokeWidth="0.4" />
      <rect x="38" y="92" width="24" height="5" fill="none" stroke="#232D2F" strokeWidth="0.4" />
    </svg>
  );
}
