import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Formation, SquadSlot, Team } from "@/types";
import { buildEmptySquad, remapSquadToFormation } from "@/lib/formations";

interface TeamState {
  team: Team | null;
  status: "idle" | "loading" | "ready" | "saving" | "error";
  isDirty: boolean;
  error: string | null;
}

const initialState: TeamState = {
  team: null,
  status: "idle",
  isDirty: false,
  error: null,
};

const teamSlice = createSlice({
  name: "team",
  initialState,
  reducers: {
    teamLoading(state) {
      state.status = "loading";
    },
    teamLoaded(state, action: PayloadAction<Team>) {
      state.team = action.payload;
      state.status = "ready";
      state.isDirty = false;
    },
    teamSaving(state) {
      state.status = "saving";
    },
    teamSaved(state) {
      state.status = "ready";
      state.isDirty = false;
    },
    teamError(state, action: PayloadAction<string>) {
      state.status = "error";
      state.error = action.payload;
    },
    renameTeam(state, action: PayloadAction<string>) {
      if (!state.team) return;
      state.team.name = action.payload;
      state.isDirty = true;
    },
    setTeamLogoSeed(state, action: PayloadAction<string>) {
      if (!state.team) return;
      state.team.logoSeed = action.payload;
      state.isDirty = true;
    },
    setFormation(state, action: PayloadAction<Formation>) {
      if (!state.team) return;
      state.team.squad = remapSquadToFormation(state.team.squad, action.payload);
      state.team.formation = action.payload;
      state.isDirty = true;
    },
    resetSquad(state) {
      if (!state.team) return;
      state.team.squad = buildEmptySquad(state.team.formation);
      state.isDirty = true;
    },
    /** Moves a player between two slots (drag-and-drop), swapping occupants if both are filled. */
    movePlayerBetweenSlots(
      state,
      action: PayloadAction<{ fromSlotId: string; toSlotId: string }>
    ) {
      if (!state.team) return;
      const { fromSlotId, toSlotId } = action.payload;
      const from = state.team.squad.find((s) => s.slotId === fromSlotId);
      const to = state.team.squad.find((s) => s.slotId === toSlotId);
      if (!from || !to) return;

      const temp = to.playerId;
      to.playerId = from.playerId;
      from.playerId = temp;
      state.isDirty = true;
    },
    /** Assigns a purchased player to the first open, position-matching slot (bench first if starters full). */
    assignPlayerToSquad(
      state,
      action: PayloadAction<{ playerId: string; slotId?: string }>
    ) {
      if (!state.team) return;
      const { playerId, slotId } = action.payload;

      if (slotId) {
        const slot = state.team.squad.find((s) => s.slotId === slotId);
        if (slot) slot.playerId = playerId;
        state.isDirty = true;
        return;
      }

      const benchSlot = state.team.squad.find(
        (s) => s.position === "BENCH" && s.playerId === null
      );
      if (benchSlot) {
        benchSlot.playerId = playerId;
        state.isDirty = true;
      }
    },
    removePlayerFromSlot(state, action: PayloadAction<string>) {
      if (!state.team) return;
      const slot = state.team.squad.find((s) => s.slotId === action.payload);
      if (slot) slot.playerId = null;
      state.isDirty = true;
    },
    removePlayerFromSquadByPlayerId(state, action: PayloadAction<string>) {
      if (!state.team) return;
      for (const slot of state.team.squad) {
        if (slot.playerId === action.payload) slot.playerId = null;
      }
      state.isDirty = true;
    },
    adjustBudget(state, action: PayloadAction<number>) {
      if (!state.team) return;
      state.team.budget += action.payload;
      state.isDirty = true;
    },
    toggleFavorite(state, action: PayloadAction<string>) {
      if (!state.team) return;
      const idx = state.team.favorites.indexOf(action.payload);
      if (idx >= 0) state.team.favorites.splice(idx, 1);
      else state.team.favorites.push(action.payload);
      state.isDirty = true;
    },
    replaceSquad(state, action: PayloadAction<SquadSlot[]>) {
      if (!state.team) return;
      state.team.squad = action.payload;
      state.isDirty = true;
    },
  },
});

export const {
  teamLoading,
  teamLoaded,
  teamSaving,
  teamSaved,
  teamError,
  renameTeam,
  setTeamLogoSeed,
  setFormation,
  resetSquad,
  movePlayerBetweenSlots,
  assignPlayerToSquad,
  removePlayerFromSlot,
  removePlayerFromSquadByPlayerId,
  adjustBudget,
  toggleFavorite,
  replaceSquad,
} = teamSlice.actions;

export default teamSlice.reducer;
