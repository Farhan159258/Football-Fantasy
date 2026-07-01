"use client";

import { useDraggable, useDroppable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { X, Plus } from "lucide-react";
import { Player, SquadSlot } from "@/types";
import { cn } from "@/lib/utils";

interface PlayerSlotProps {
  slot: SquadSlot;
  player: Player | undefined;
  onRemove: (slotId: string) => void;
  variant?: "pitch" | "bench";
}

export function PlayerSlot({ slot, player, onRemove, variant = "pitch" }: PlayerSlotProps) {
  const { setNodeRef: setDropRef, isOver } = useDroppable({ id: slot.slotId });
  const { attributes, listeners, setNodeRef: setDragRef, transform, isDragging } = useDraggable({
    id: slot.slotId,
    disabled: !player,
  });

  const style = transform
    ? { transform: CSS.Translate.toString(transform), zIndex: 50 }
    : undefined;

  if (variant === "bench") {
    return (
      <div
        ref={setDropRef}
        className={cn(
          "flex h-24 w-20 shrink-0 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border bg-surface-raised p-2 transition-colors",
          isOver && "border-pitch bg-pitch/10"
        )}
      >
        {player ? (
          <div
            ref={setDragRef}
            style={style}
            {...listeners}
            {...attributes}
            className={cn("relative flex flex-col items-center gap-1 cursor-grab active:cursor-grabbing", isDragging && "opacity-40")}
          >
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRemove(slot.slotId);
              }}
              className="absolute -right-2 -top-2 rounded-full bg-danger p-0.5 text-white"
              aria-label="Remove player"
            >
              <X className="h-3 w-3" />
            </button>
            <div className="h-9 w-9 rounded-full bg-pitch/20 text-center text-xs font-semibold leading-9 text-pitch-light">
              {player.rating}
            </div>
            <span className="max-w-[72px] truncate text-center text-[10px] text-ink-muted">
              {player.name.split(" ").slice(-1)[0]}
            </span>
          </div>
        ) : (
          <Plus className="h-4 w-4 text-ink-faint" />
        )}
      </div>
    );
  }

  return (
    <div
      ref={setDropRef}
      className={cn(
        "flex h-16 w-16 flex-col items-center justify-center rounded-full border-2 border-dashed border-transparent transition-colors",
        isOver && "border-pitch bg-pitch/20"
      )}
    >
      {player ? (
        <div
          ref={setDragRef}
          style={style}
          {...listeners}
          {...attributes}
          className={cn(
            "group relative flex flex-col items-center gap-0.5 cursor-grab active:cursor-grabbing",
            isDragging && "opacity-40"
          )}
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              onRemove(slot.slotId);
            }}
            className="absolute -right-1 -top-1 rounded-full bg-danger p-0.5 text-white opacity-0 transition-opacity group-hover:opacity-100"
            aria-label="Remove player"
          >
            <X className="h-3 w-3" />
          </button>
          <div className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-gold bg-surface text-xs font-bold text-gold shadow-card">
            {player.rating}
          </div>
          <span className="max-w-[68px] truncate rounded bg-background/70 px-1 text-[10px] font-medium text-ink backdrop-blur">
            {player.name.split(" ").slice(-1)[0]}
          </span>
        </div>
      ) : (
        <div className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-dashed border-ink-faint/50 text-ink-faint">
          <Plus className="h-4 w-4" />
        </div>
      )}
    </div>
  );
}
