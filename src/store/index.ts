import { configureStore } from "@reduxjs/toolkit";
import authReducer from "@/features/auth/authSlice";
import teamReducer from "@/features/team/teamSlice";
import marketReducer from "@/features/market/marketSlice";
import uiReducer from "@/features/ui/uiSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    team: teamReducer,
    market: marketReducer,
    ui: uiReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
