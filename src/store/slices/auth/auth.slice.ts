import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AuthUser } from "@/types";
import type { AuthSliceState } from "./auth.types";

const initialState: AuthSliceState = {
  status: "idle",
  user: null,
  sessionExpiredReason: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setAuthLoading(state) {
      state.status = "loading";
    },
    setAuthenticatedUser(state, action: PayloadAction<AuthUser>) {
      state.status = "authenticated";
      state.user = action.payload;
      state.sessionExpiredReason = null;
    },
    clearAuthSession(state, action: PayloadAction<{ reason?: string } | undefined>) {
      state.status = "unauthenticated";
      state.user = null;
      state.sessionExpiredReason = action.payload?.reason ?? null;
    },
  },
});

export const { setAuthLoading, setAuthenticatedUser, clearAuthSession } = authSlice.actions;
export const authReducer = authSlice.reducer;
