"use client";

import { AppShell } from "@/components/layout/AppShell";
import { StatCard } from "@/components/dashboard/StatCard";
import { PlayerCard } from "@/components/players/PlayerCard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useAppSelector } from "@/store/hooks";
import { usePlayers } from "@/hooks/usePlayers";
import { calculateAverageRating, calculateSquadValue, squadSize } from "@/lib/squadRules";
import { formatCurrency } from "@/lib/utils";
import { Wallet, Users, Star, ShieldHalf, TrendingUp } from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const { team, status } = useAppSelector((s) => s.team);
  const { playerMap, loading: playersLoading } = usePlayers();

  const loading = status === "loading" || playersLoading || !team;

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-2xl font-bold text-ink">Dashboard</h1>
          <p className="text-sm text-ink-muted">
            Overview of {team?.name ?? "your team"} — formation {team?.formation ?? "—"}.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
        ) : (
          <DashboardStats
            squadValue={calculateSquadValue(team.squad, playerMap)}
            budget={team.budget}
            count={squadSize(team.squad)}
            avgRating={calculateAverageRating(team.squad, playerMap)}
            formation={team.formation}
          />
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Top players</CardTitle>
              <CardDescription>Your five highest-rated squad members.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)
              ) : (
                <TopPlayers />
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick actions</CardTitle>
              <CardDescription>Jump back into building your squad.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <QuickLink href="/team-builder" label="Open team builder" />
              <QuickLink href="/transfer-market" label="Browse transfer market" />
              <QuickLink href="/statistics" label="View squad statistics" />
              {team && squadSize(team.squad) < 15 && (
                <div className="rounded-lg border border-gold/30 bg-gold/10 p-3 text-xs text-gold-light">
                  Your squad has {15 - squadSize(team.squad)} open slot
                  {15 - squadSize(team.squad) === 1 ? "" : "s"}. Head to the transfer market to fill it out.
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}

function DashboardStats({
  squadValue,
  budget,
  count,
  avgRating,
  formation,
}: {
  squadValue: number;
  budget: number;
  count: number;
  avgRating: number;
  formation: string;
}) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
      <StatCard label="Squad value" value={formatCurrency(squadValue)} icon={TrendingUp} accent="pitch" />
      <StatCard label="Remaining budget" value={formatCurrency(budget)} icon={Wallet} accent="gold" />
      <StatCard label="Player count" value={`${count}/15`} icon={Users} accent="info" />
      <StatCard label="Average rating" value={avgRating ? avgRating.toFixed(1) : "—"} icon={Star} accent="gold" />
      <StatCard label="Formation" value={formation} icon={ShieldHalf} accent="pitch" />
    </div>
  );
}

function TopPlayers() {
  const { team } = useAppSelector((s) => s.team);
  const { playerMap } = usePlayers();

  if (!team) return null;

  const topPlayers = team.squad
    .filter((s) => s.playerId)
    .map((s) => playerMap.get(s.playerId as string))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 5);

  if (topPlayers.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border py-10 text-center">
        <Badge variant="outline">No players yet</Badge>
        <p className="text-sm text-ink-muted">
          Visit the{" "}
          <Link href="/transfer-market" className="text-pitch hover:underline">
            transfer market
          </Link>{" "}
          to sign your first players.
        </p>
      </div>
    );
  }

  return (
    <>
      {topPlayers.map((player) => (
        <PlayerCard key={player.id} player={player} compact />
      ))}
    </>
  );
}

function QuickLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between rounded-lg border border-border bg-surface-raised px-3 py-2.5 text-sm font-medium text-ink transition-colors hover:border-pitch/50 hover:text-pitch-light"
    >
      {label}
      <span aria-hidden>→</span>
    </Link>
  );
}
