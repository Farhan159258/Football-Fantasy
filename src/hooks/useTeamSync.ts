"use client";

import { useEffect, useRef, useCallback } from "react";
import { toast } from "sonner";
import { teamService } from "@/services/teamService";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { teamLoading, teamLoaded, teamSaving, teamSaved, teamError } from "@/features/team/teamSlice";

/**
 * Subscribes to real-time team updates for the current user (Firestore
 * onSnapshot, or the localStorage-backed demo equivalent) and provides a
 * debounced-on-call `save()` that persists the current Redux team state.
 */
export function useTeamSync(uid: string | undefined) {
  const dispatch = useAppDispatch();
  const { team, status, isDirty } = useAppSelector((s) => s.team);
  const saveTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!uid) return;
    dispatch(teamLoading());
    const unsubscribe = teamService.subscribeToTeam(
      uid,
      (loadedTeam) => {
        dispatch(teamLoaded(loadedTeam));
      },
      (err) => {
        dispatch(teamError(err.message));
        toast.error(
          "Couldn't load your team. If you just set up Firebase, make sure your Firestore security rules are published (see README)."
        );
      }
    );
    return unsubscribe;
  }, [uid, dispatch]);

  const save = useCallback(async () => {
    if (!team) return;
    dispatch(teamSaving());
    try {
      await teamService.saveTeam(team);
      dispatch(teamSaved());
    } catch (err) {
      dispatch(teamError(err instanceof Error ? err.message : "Failed to save team."));
    }
  }, [team, dispatch]);

  /** Debounced auto-save, useful after rapid drag-and-drop actions. */
  const saveDebounced = useCallback(
    (delayMs = 800) => {
      if (saveTimeout.current) clearTimeout(saveTimeout.current);
      saveTimeout.current = setTimeout(() => {
        void save();
      }, delayMs);
    },
    [save]
  );

  return { team, status, isDirty, save, saveDebounced };
}