"use client";

import { useState } from "react";
import { DndContext, DragEndEvent, PointerSensor, useSensor, useSensors, DragOverlay, DragStartEvent } from "@dnd-kit/core";
import { toast } from "sonner";
import { Save, RotateCcw, CheckCircle2, AlertTriangle, Loader2 } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { FormationPitch } from "@/components/team/FormationPitch";
import { BenchList } from "@/components/team/BenchList";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { usePlayers } from "@/hooks/usePlayers";
import { useAuth } from "@/hooks/useAuth";
import { useTeamSync } from "@/hooks/useTeamSync";
import {
  renameTeam,
  setFormation,
  movePlayerBetweenSlots,
  removePlayerFromSlot,
  resetSquad,
} from "@/features/team/teamSlice";
import { validateSquad } from "@/lib/squadRules";
import { Formation } from "@/types";
import { cn } from "@/lib/utils";

const FORMATIONS: Formation[] = ["4-3-3", "4-4-2", "3-5-2", "4-2-3-1"];

export default function TeamBuilderPage() {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const { save } = useTeamSync(user?.uid);
  const { team, isDirty, status } = useAppSelector((s) => s.team);
  const { playerMap, loading } = usePlayers();
  const [activeDragId, setActiveDragId] = useState<string | null>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));

  const handleDragStart = (event: DragStartEvent) => setActiveDragId(String(event.active.id));

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveDragId(null);
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    dispatch(movePlayerBetweenSlots({ fromSlotId: String(active.id), toSlotId: String(over.id) }));
  };

  const handleSave = async () => {
    if (!team) return;
    const result = validateSquad(team, playerMap);
    if (!result.valid) {
      toast.error(`Fix ${result.errors.length} squad issue${result.errors.length > 1 ? "s" : ""} before saving.`);
      return;
    }
    await save();
    toast.success("Team saved.");
  };

  if (loading || !team) {
    return (
      <AppShell>
        <div className="mx-auto max-w-6xl space-y-6">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="aspect-[4/5] w-full max-w-md" />
        </div>
      </AppShell>
    );
  }

  const validation = validateSquad(team, playerMap);
  const draggedPlayer = activeDragId
    ? playerMap.get(team.squad.find((s) => s.slotId === activeDragId)?.playerId ?? "")
    : undefined;

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex-1 space-y-2">
            <label className="text-xs font-medium text-ink-muted">Team name</label>
            <Input
              value={team.name}
              onChange={(e) => dispatch(renameTeam(e.target.value))}
              className="max-w-xs font-display text-lg font-semibold"
            />
          </div>

          <div className="flex items-end gap-3">
            <div className="space-y-2">
              <label className="text-xs font-medium text-ink-muted">Formation</label>
              <Select value={team.formation} onValueChange={(v) => dispatch(setFormation(v as Formation))}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FORMATIONS.map((f) => (
                    <SelectItem key={f} value={f}>
                      {f}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button variant="secondary" onClick={() => dispatch(resetSquad())}>
              <RotateCcw className="h-4 w-4" /> Clear
            </Button>
            <Button onClick={handleSave} disabled={status === "saving"}>
              {status === "saving" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {isDirty ? "Save changes" : "Saved"}
            </Button>
          </div>
        </div>

        <ValidationPanel errors={validation.errors} valid={validation.valid} />

        <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_280px]">
            <div className="space-y-4">
              <FormationPitch
                formation={team.formation}
                squad={team.squad}
                playerMap={playerMap}
                onRemove={(slotId) => dispatch(removePlayerFromSlot(slotId))}
              />
              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-muted">Bench</h3>
                <BenchList
                  squad={team.squad}
                  playerMap={playerMap}
                  onRemove={(slotId) => dispatch(removePlayerFromSlot(slotId))}
                />
              </div>
            </div>

            <SquadSummary />
          </div>

          <DragOverlay>
            {draggedPlayer && (
              <div className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-gold bg-surface text-xs font-bold text-gold shadow-glow">
                {draggedPlayer.rating}
              </div>
            )}
          </DragOverlay>
        </DndContext>
      </div>
    </AppShell>
  );
}

function ValidationPanel({ errors, valid }: { errors: string[]; valid: boolean }) {
  if (valid) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-pitch/30 bg-pitch/10 px-4 py-2.5 text-sm text-pitch-light">
        <CheckCircle2 className="h-4 w-4" /> Squad is valid and ready to save.
      </div>
    );
  }
  return (
    <div className="space-y-1 rounded-lg border border-gold/30 bg-gold/10 px-4 py-2.5 text-sm text-gold-light">
      <div className="flex items-center gap-2 font-medium">
        <AlertTriangle className="h-4 w-4" /> {errors.length} issue{errors.length > 1 ? "s" : ""} to resolve
      </div>
      <ul className="ml-6 list-disc space-y-0.5 text-xs text-gold-light/90">
        {errors.map((e, i) => (
          <li key={i}>{e}</li>
        ))}
      </ul>
    </div>
  );
}

function SquadSummary() {
  const { team } = useAppSelector((s) => s.team);
  const { playerMap } = usePlayers();
  if (!team) return null;

  const filled = team.squad.filter((s) => s.playerId);
  const clubCounts = new Map<string, number>();
  for (const slot of filled) {
    const p = playerMap.get(slot.playerId as string);
    if (p) clubCounts.set(p.club, (clubCounts.get(p.club) ?? 0) + 1);
  }

  return (
    <Card className="h-fit">
      <CardHeader>
        <CardTitle>Squad breakdown</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex justify-between text-sm">
          <span className="text-ink-muted">Players</span>
          <span className="font-semibold text-ink">{filled.length}/15</span>
        </div>
        <div className="space-y-1.5">
          {Array.from(clubCounts.entries())
            .sort((a, b) => b[1] - a[1])
            .map(([club, count]) => (
              <div key={club} className="flex items-center justify-between text-xs">
                <span className="truncate text-ink-muted">{club}</span>
                <span
                  className={cn(
                    "font-mono font-semibold",
                    count > 3 ? "text-danger" : "text-ink"
                  )}
                >
                  {count}/3
                </span>
              </div>
            ))}
          {clubCounts.size === 0 && <p className="text-xs text-ink-faint">No players signed yet.</p>}
        </div>
      </CardContent>
    </Card>
  );
}
