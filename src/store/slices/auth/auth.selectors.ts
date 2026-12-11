import { createSelector } from "@reduxjs/toolkit";
import type { AuthRootSlice } from "./auth.types";

export const selectAuthState = (state: AuthRootSlice) => state.auth;
export const selectCurrentUser = (state: AuthRootSlice) => state.auth.user;
export const selectAuthStatus = (state: AuthRootSlice) => state.auth.status;
export const selectIsAuthenticated = (state: AuthRootSlice) =>
  state.auth.status === "authenticated" && state.auth.user !== null;
export const selectSessionExpiredReason = (state: AuthRootSlice) => state.auth.sessionExpiredReason;

export const selectUserRoles = createSelector(selectCurrentUser, (user) => user?.roles ?? []);

export const selectUserPermissions = createSelector(
  selectCurrentUser,
  (user) => user?.permissions ?? [],
);
