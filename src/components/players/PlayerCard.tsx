"use client";

import Image from "next/image";
import { Star, Heart } from "lucide-react";
import { Player } from "@/types";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, cn } from "@/lib/utils";

const POSITION_COLOR: Record<Player["position"], string> = {
  GK: "info",
  DEF: "default",
  MID: "gold",
  FWD: "danger",
};

interface PlayerCardProps {
  player: Player;
  isFavorite?: boolean;
  onToggleFavorite?: (id: string) => void;
  onClick?: (player: Player) => void;
  compact?: boolean;
  actions?: React.ReactNode;
  className?: string;
}

export function PlayerCard({
  player,
  isFavorite,
  onToggleFavorite,
  onClick,
  compact = false,
  actions,
  className,
}: PlayerCardProps) {
  return (
    <div
      className={cn(
        "group relative flex items-center gap-3 rounded-xl border border-border bg-surface p-3 transition-colors hover:border-pitch/50",
        onClick && "cursor-pointer",
        className
      )}
      onClick={() => onClick?.(player)}
    >
      <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full bg-surface-raised">
        <Image src={player.photoUrl} alt={player.name} fill sizes="44px" className="object-cover" unoptimized />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-semibold text-ink">{player.name}</p>
          <Badge variant={POSITION_COLOR[player.position] as "default" | "gold" | "info" | "danger"}>
            {player.position}
          </Badge>
        </div>
        <p className="truncate text-xs text-ink-muted">
          {player.club} · {player.nationality}
          {!compact && ` · Age ${player.age}`}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <div className="flex items-center gap-1 text-xs font-semibold text-gold">
          <Star className="h-3.5 w-3.5 fill-gold text-gold" />
          {player.rating}
        </div>
        <div className="w-16 text-right font-mono text-sm font-semibold text-ink">
          {formatCurrency(player.price)}
        </div>
        {onToggleFavorite && (
          <button
            aria-label="Toggle favorite"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(player.id);
            }}
            className="text-ink-faint transition-colors hover:text-danger"
          >
            <Heart className={cn("h-4 w-4", isFavorite && "fill-danger text-danger")} />
          </button>
        )}
        {actions}
      </div>
    </div>
  );
}
