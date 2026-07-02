"use client";

import { useMemo } from "react";
import { toast } from "sonner";
import { ShoppingCart, Ban } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PlayerFilters } from "@/components/players/PlayerFilters";
import { PlayerCard } from "@/components/players/PlayerCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { usePlayers, useFilteredPlayers } from "@/hooks/usePlayers";
import { useAuth } from "@/hooks/useAuth";
import { playerService } from "@/services/playerService";
import { teamService } from "@/services/teamService";
import { persistCurrentTeam } from "@/store/persistTeam";
import {
  setSearch,
  commitSearchToHistory,
  setClubFilter,
  setPositionFilter,
  setNationalityFilter,
  setMinRating,
  setMaxPrice,
  setSortBy,
  resetFilters,
  recordTransfer,
} from "@/features/market/marketSlice";
import {
  assignPlayerToSquad,
  removePlayerFromSquadByPlayerId,
  adjustBudget,
  toggleFavorite,
} from "@/features/team/teamSlice";
import { canAddPlayerToClub, isSquadFull } from "@/lib/squadRules";
import { Player } from "@/types";

export default function TransferMarketPage() {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const { players, playerMap, loading } = usePlayers();
  const { team } = useAppSelector((s) => s.team);
  const filters = useAppSelector((s) => s.market.filters);
  const searchHistory = useAppSelector((s) => s.market.searchHistory);

  const clubs = useMemo(() => playerService.getUniqueClubs(), []);
  const nationalities = useMemo(() => playerService.getUniqueNationalities(), []);
  const filtered = useFilteredPlayers(players, filters);

  const ownedIds = useMemo(
    () => new Set((team?.squad ?? []).map((s) => s.playerId).filter(Boolean) as string[]),
    [team]
  );

  const handleBuy = async (player: Player) => {
    if (!team || !user) return;

    if (isSquadFull(team.squad)) {
      toast.error("Your squad is full (15/15). Sell a player first.");
      return;
    }
    if (team.budget < player.price) {
      toast.error(`Not enough budget to sign ${player.name}.`);
      return;
    }
    if (!canAddPlayerToClub(team.squad, playerMap, player.club)) {
      toast.error(`You already have 3 players from ${player.club}.`);
      return;
    }

    dispatch(assignPlayerToSquad({ playerId: player.id }));
    dispatch(adjustBudget(-player.price));
    dispatch(recordTransfer(player.id));
    void teamService.logTransaction({
      userId: user.uid,
      teamId: team.id,
      playerId: player.id,
      playerName: player.name,
      type: "BUY",
      price: player.price,
    });

    const saved = await persistCurrentTeam();
    if (saved) {
      toast.success(`Signed ${player.name} for €${player.price.toFixed(1)}m.`);
    } else {
      toast.error(`Signed ${player.name}, but couldn't save — check your connection and try again.`);
    }
  };

  const handleSell = async (player: Player) => {
    if (!team || !user) return;
    dispatch(removePlayerFromSquadByPlayerId(player.id));
    dispatch(adjustBudget(player.price));
    dispatch(recordTransfer(player.id));
    void teamService.logTransaction({
      userId: user.uid,
      teamId: team.id,
      playerId: player.id,
      playerName: player.name,
      type: "SELL",
      price: player.price,
    });

    const saved = await persistCurrentTeam();
    if (saved) {
      toast.success(`Sold ${player.name} for €${player.price.toFixed(1)}m.`);
    } else {
      toast.error(`Sold ${player.name}, but couldn't save — check your connection and try again.`);
    }
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">Transfer Market</h1>
          <p className="text-sm text-ink-muted">
            {filtered.length} of {players.length} players · Budget {team ? `€${team.budget.toFixed(1)}m` : "—"}
          </p>
        </div>

        <PlayerFilters
          filters={filters}
          clubs={clubs}
          nationalities={nationalities}
          searchHistory={searchHistory}
          onSearchChange={(v) => dispatch(setSearch(v))}
          onSearchCommit={(v) => dispatch(commitSearchToHistory(v))}
          onClubChange={(v) => dispatch(setClubFilter(v))}
          onPositionChange={(v) => dispatch(setPositionFilter(v))}
          onNationalityChange={(v) => dispatch(setNationalityFilter(v))}
          onMinRatingChange={(v) => dispatch(setMinRating(v))}
          onMaxPriceChange={(v) => dispatch(setMaxPrice(v))}
          onSortChange={(v) => dispatch(setSortBy(v))}
          onReset={() => dispatch(resetFilters())}
        />

        <div className="space-y-2">
          {loading ? (
            Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border py-12 text-center">
              <Ban className="h-5 w-5 text-ink-faint" />
              <p className="text-sm text-ink-muted">No players match your filters.</p>
            </div>
          ) : (
            filtered.map((player) => {
              const owned = ownedIds.has(player.id);
              return (
                <PlayerCard
                  key={player.id}
                  player={player}
                  isFavorite={team?.favorites.includes(player.id)}
                  onToggleFavorite={(id) => dispatch(toggleFavorite(id))}
                  actions={
                    owned ? (
                      <Button size="sm" variant="destructive" onClick={() => handleSell(player)}>
                        Sell
                      </Button>
                    ) : (
                      <Button size="sm" onClick={() => handleBuy(player)}>
                        <ShoppingCart className="h-3.5 w-3.5" /> Buy
                      </Button>
                    )
                  }
                />
              );
            })
          )}
        </div>
      </div>
    </AppShell>
  );
}