import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { AppUser } from "@/types";

interface AuthState {
  user: AppUser | null;
  status: "idle" | "loading" | "authenticated" | "unauthenticated";
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  status: "idle",
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    authLoading(state) {
      state.status = "loading";
      state.error = null;
    },
    authSucceeded(state, action: PayloadAction<AppUser>) {
      state.user = action.payload;
      state.status = "authenticated";
      state.error = null;
    },
    authSignedOut(state) {
      state.user = null;
      state.status = "unauthenticated";
    },
    authFailed(state, action: PayloadAction<string>) {
      state.status = "unauthenticated";
      state.error = action.payload;
    },
  },
});

export const { authLoading, authSucceeded, authSignedOut, authFailed } = authSlice.actions;
export default authSlice.reducer;
