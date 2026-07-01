"use client";

import { useMemo } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppSelector } from "@/store/hooks";
import { usePlayers } from "@/hooks/usePlayers";
import {
  PositionDistributionChart,
  SquadValuePieChart,
  ClubRepresentationChart,
  AverageRatingChart,
} from "@/components/charts/StatCharts";
import { Position } from "@/types";

const POSITIONS: Position[] = ["GK", "DEF", "MID", "FWD"];

export default function StatisticsPage() {
  const { team, status } = useAppSelector((s) => s.team);
  const { playerMap, loading } = usePlayers();

  const squadPlayers = useMemo(() => {
    if (!team) return [];
    return team.squad
      .filter((s) => s.playerId)
      .map((s) => playerMap.get(s.playerId as string))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
  }, [team, playerMap]);

  const positionDistribution = useMemo(
    () => POSITIONS.map((position) => ({ position, count: squadPlayers.filter((p) => p.position === position).length })),
    [squadPlayers]
  );

  const valueDistribution = useMemo(
    () =>
      POSITIONS.map((position) => ({
        name: position,
        value: squadPlayers.filter((p) => p.position === position).reduce((s, p) => s + p.price, 0),
      })).filter((d) => d.value > 0),
    [squadPlayers]
  );

  const clubRepresentation = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of squadPlayers) counts.set(p.club, (counts.get(p.club) ?? 0) + 1);
    return Array.from(counts.entries())
      .map(([club, count]) => ({ club, count }))
      .sort((a, b) => b.count - a.count);
  }, [squadPlayers]);

  const averageRatings = useMemo(
    () =>
      POSITIONS.map((position) => {
        const group = squadPlayers.filter((p) => p.position === position);
        const avg = group.length ? group.reduce((s, p) => s + p.rating, 0) / group.length : 0;
        return { position, avgRating: Math.round(avg * 10) / 10 };
      }),
    [squadPlayers]
  );

  const isLoading = loading || status === "loading" || !team;

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">Statistics</h1>
          <p className="text-sm text-ink-muted">Breakdown of your current squad composition.</p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-64 w-full" />
            ))}
          </div>
        ) : squadPlayers.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center text-sm text-ink-muted">
              Sign some players in the transfer market to see squad statistics.
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Position distribution</CardTitle>
                <CardDescription>Player count by position.</CardDescription>
              </CardHeader>
              <CardContent>
                <PositionDistributionChart data={positionDistribution} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Squad value distribution</CardTitle>
                <CardDescription>Total spend by position.</CardDescription>
              </CardHeader>
              <CardContent>
                <SquadValuePieChart data={valueDistribution} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Average rating</CardTitle>
                <CardDescription>Mean overall rating by position.</CardDescription>
              </CardHeader>
              <CardContent>
                <AverageRatingChart data={averageRatings} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Club representation</CardTitle>
                <CardDescription>How many players from each club (max 3).</CardDescription>
              </CardHeader>
              <CardContent>
                <ClubRepresentationChart data={clubRepresentation} />
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </AppShell>
  );
}
