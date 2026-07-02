import { store } from "@/store";
import { teamService } from "@/services/teamService";
import { teamSaving, teamSaved, teamError } from "@/features/team/teamSlice";

/**
 * Persists whatever the current team state is *right now* by reading
 * directly from the store (not a React-captured value), so it's safe to
 * call immediately after a dispatch in the same event handler — e.g. right
 * after a buy/sell action — without hitting a stale-closure bug.
 */
export async function persistCurrentTeam(): Promise<boolean> {
  const team = store.getState().team.team;
  if (!team) return false;

  store.dispatch(teamSaving());
  try {
    await teamService.saveTeam(team);
    store.dispatch(teamSaved());
    return true;
  } catch (err) {
    store.dispatch(teamError(err instanceof Error ? err.message : "Failed to save team."));
    return false;
  }
}