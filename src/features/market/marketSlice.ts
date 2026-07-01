import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { PlayerFilters } from "@/types";

interface MarketState {
  filters: PlayerFilters;
  searchHistory: string[];
  recentTransferPlayerIds: string[]; // most recent first
}

const initialState: MarketState = {
  filters: {
    search: "",
    club: "ALL",
    position: "ALL",
    nationality: "ALL",
    minRating: 0,
    maxPrice: 200,
    sortBy: "rating-desc",
  },
  searchHistory: [],
  recentTransferPlayerIds: [],
};

const marketSlice = createSlice({
  name: "market",
  initialState,
  reducers: {
    setSearch(state, action: PayloadAction<string>) {
      state.filters.search = action.payload;
    },
    commitSearchToHistory(state, action: PayloadAction<string>) {
      const term = action.payload.trim();
      if (!term) return;
      state.searchHistory = [term, ...state.searchHistory.filter((t) => t !== term)].slice(0, 8);
    },
    clearSearchHistory(state) {
      state.searchHistory = [];
    },
    setClubFilter(state, action: PayloadAction<string>) {
      state.filters.club = action.payload;
    },
    setPositionFilter(state, action: PayloadAction<PlayerFilters["position"]>) {
      state.filters.position = action.payload;
    },
    setNationalityFilter(state, action: PayloadAction<string>) {
      state.filters.nationality = action.payload;
    },
    setMinRating(state, action: PayloadAction<number>) {
      state.filters.minRating = action.payload;
    },
    setMaxPrice(state, action: PayloadAction<number>) {
      state.filters.maxPrice = action.payload;
    },
    setSortBy(state, action: PayloadAction<PlayerFilters["sortBy"]>) {
      state.filters.sortBy = action.payload;
    },
    resetFilters(state) {
      state.filters = initialState.filters;
    },
    recordTransfer(state, action: PayloadAction<string>) {
      state.recentTransferPlayerIds = [
        action.payload,
        ...state.recentTransferPlayerIds.filter((id) => id !== action.payload),
      ].slice(0, 10);
    },
  },
});

export const {
  setSearch,
  commitSearchToHistory,
  clearSearchHistory,
  setClubFilter,
  setPositionFilter,
  setNationalityFilter,
  setMinRating,
  setMaxPrice,
  setSortBy,
  resetFilters,
  recordTransfer,
} = marketSlice.actions;

export default marketSlice.reducer;
