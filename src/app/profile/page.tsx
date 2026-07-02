"use client";

import { useRef, useState } from "react";
import { toPng } from "html-to-image";
import { toast } from "sonner";
import { Shuffle, Download, Share2, Heart } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { PlayerCard } from "@/components/players/PlayerCard";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { useAuth } from "@/hooks/useAuth";
import { usePlayers } from "@/hooks/usePlayers";
import { setTeamLogoSeed, toggleFavorite } from "@/features/team/teamSlice";
import { formatCurrency, initials } from "@/lib/utils";
import { calculateSquadValue, squadSize } from "@/lib/squadRules";

export default function ProfilePage() {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const { team } = useAppSelector((s) => s.team);
  const { playerMap } = usePlayers();
  const exportRef = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState(false);

  const handleShuffleLogo = () => {
    if (!team) return;
    dispatch(setTeamLogoSeed(`${team.name}-${Date.now()}`));
  };

  const handleExport = async () => {
    if (!exportRef.current) return;
    setExporting(true);
    try {
      const dataUrl = await toPng(exportRef.current, { backgroundColor: "#0B0F0E", pixelRatio: 2 });
      const link = document.createElement("a");
      link.download = `${team?.name ?? "team"}-card.png`;
      link.href = dataUrl;
      link.click();
      toast.success("Team card exported.");
    } catch {
      toast.error("Couldn't export the team card.");
    } finally {
      setExporting(false);
    }
  };

  const handleShare = async () => {
    if (!team) return;
    const url = `${window.location.origin}/teams/${team.ownerId}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Share link copied to clipboard.");
    } catch {
      toast.error("Couldn't copy link.");
    }
  };

  if (!user || !team) {
    return (
      <AppShell>
        <div className="mx-auto max-w-4xl space-y-6">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      </AppShell>
    );
  }

  const favoritePlayers = team.favorites
    .map((id) => playerMap.get(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">Profile</h1>
          <p className="text-sm text-ink-muted">Manage your identity, team badge, and favorites.</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Manager</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-4">
            <Avatar className="h-14 w-14">
              <AvatarImage src={user.photoURL ?? undefined} />
              <AvatarFallback className="text-base">
                {initials(user.displayName ?? user.email ?? "U")}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-display text-lg font-semibold text-ink">
                {user.displayName ?? "Unnamed Manager"}
              </p>
              <p className="text-sm text-ink-muted">{user.email}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Team card</CardTitle>
            <CardDescription>Export a shareable image of your squad, or copy a public link.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div
              ref={exportRef}
              className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-6"
            >
              <div
                className="h-16 w-16 shrink-0 rounded-full bg-cover bg-center ring-2 ring-gold"
                style={{
                  backgroundImage: `url(https://api.dicebear.com/7.x/shapes/svg?seed=${encodeURIComponent(team.logoSeed)})`,
                }}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-xl font-bold text-ink">{team.name}</p>
                <p className="text-sm text-ink-muted">{team.formation} · Managed by {user.displayName ?? user.email}</p>
              </div>
              <div className="text-right">
                <p className="font-mono text-lg font-semibold text-gold">
                  {formatCurrency(calculateSquadValue(team.squad, playerMap))}
                </p>
                <p className="text-xs text-ink-muted">{squadSize(team.squad)}/15 players</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={handleShuffleLogo}>
                <Shuffle className="h-4 w-4" /> Shuffle badge
              </Button>
              <Button variant="secondary" onClick={handleExport} disabled={exporting}>
                <Download className="h-4 w-4" /> {exporting ? "Exporting…" : "Export as image"}
              </Button>
              <Button variant="secondary" onClick={handleShare}>
                <Share2 className="h-4 w-4" /> Copy share link
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="h-4 w-4 text-danger" /> Favorite players
            </CardTitle>
            <CardDescription>Players you&apos;ve starred in the transfer market.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {favoritePlayers.length === 0 ? (
              <p className="text-sm text-ink-faint">No favorites yet — tap the heart icon on any player.</p>
            ) : (
              favoritePlayers.map((p) => (
                <PlayerCard
                  key={p.id}
                  player={p}
                  isFavorite
                  onToggleFavorite={(id) => dispatch(toggleFavorite(id))}
                  compact
                />
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}