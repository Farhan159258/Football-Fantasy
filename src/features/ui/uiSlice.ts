import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Player } from "@/types";

interface UiState {
  sidebarOpen: boolean;
  comparePlayerIds: string[]; // max 2, for the player comparison tool
  activePlayerModal: Player | null;
}

const initialState: UiState = {
  sidebarOpen: true,
  comparePlayerIds: [],
  activePlayerModal: null,
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    toggleSidebar(state) {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setSidebarOpen(state, action: PayloadAction<boolean>) {
      state.sidebarOpen = action.payload;
    },
    openPlayerModal(state, action: PayloadAction<Player>) {
      state.activePlayerModal = action.payload;
    },
    closePlayerModal(state) {
      state.activePlayerModal = null;
    },
    toggleCompare(state, action: PayloadAction<string>) {
      const id = action.payload;
      if (state.comparePlayerIds.includes(id)) {
        state.comparePlayerIds = state.comparePlayerIds.filter((p) => p !== id);
      } else if (state.comparePlayerIds.length < 2) {
        state.comparePlayerIds.push(id);
      } else {
        state.comparePlayerIds = [state.comparePlayerIds[1], id];
      }
    },
    clearCompare(state) {
      state.comparePlayerIds = [];
    },
  },
});

export const {
  toggleSidebar,
  setSidebarOpen,
  openPlayerModal,
  closePlayerModal,
  toggleCompare,
  clearCompare,
} = uiSlice.actions;

export default uiSlice.reducer;
