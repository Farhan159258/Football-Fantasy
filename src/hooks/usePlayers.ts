"use client";

import { useEffect, useMemo, useState } from "react";
import { playerService } from "@/services/playerService";
import { Player, PlayerFilters } from "@/types";

export function usePlayers() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    playerService.getAllPlayers().then((data) => {
      if (active) {
        setPlayers(data);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const playerMap = useMemo(() => new Map(players.map((p) => [p.id, p])), [players]);

  return { players, playerMap, loading };
}

export function useFilteredPlayers(players: Player[], filters: PlayerFilters): Player[] {
  return useMemo(() => {
    let result = players.filter((p) => {
      if (filters.search && !p.name.toLowerCase().includes(filters.search.toLowerCase())) {
        return false;
      }
      if (filters.club !== "ALL" && p.club !== filters.club) return false;
      if (filters.position !== "ALL" && p.position !== filters.position) return false;
      if (filters.nationality !== "ALL" && p.nationality !== filters.nationality) return false;
      if (p.rating < filters.minRating) return false;
      if (p.price > filters.maxPrice) return false;
      return true;
    });

    switch (filters.sortBy) {
      case "price-asc":
        result = [...result].sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        result = [...result].sort((a, b) => b.price - a.price);
        break;
      case "rating-asc":
        result = [...result].sort((a, b) => a.rating - b.rating);
        break;
      case "rating-desc":
        result = [...result].sort((a, b) => b.rating - a.rating);
        break;
      case "name-asc":
        result = [...result].sort((a, b) => a.name.localeCompare(b.name));
        break;
    }

    return result;
  }, [players, filters]);
}
