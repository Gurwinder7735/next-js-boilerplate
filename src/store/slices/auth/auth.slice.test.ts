import { describe, expect, it } from "vitest";
import type { AuthUser } from "@/types";
import {
  selectAuthState,
  selectAuthStatus,
  selectCurrentUser,
  selectIsAuthenticated,
  selectSessionExpiredReason,
  selectUserPermissions,
  selectUserRoles,
} from "./auth.selectors";
import { authReducer, clearAuthSession, setAuthenticatedUser, setAuthLoading } from "./auth.slice";

const sampleUser: AuthUser = {
  id: "op-1",
  displayName: "Operator",
  roles: ["operator"],
  permissions: ["settings:read", "settings:write"],
  authMode: "pin",
};

describe("authSlice & selectors", () => {
  it("handles loading, authenticated, and cleared session states", () => {
    const initial = authReducer(undefined, { type: "@@INIT" });
    expect(initial.status).toBe("idle");
    expect(initial.user).toBeNull();

    const loading = authReducer(initial, setAuthLoading());
    expect(loading.status).toBe("loading");

    const authed = authReducer(loading, setAuthenticatedUser(sampleUser));
    expect(authed.status).toBe("authenticated");
    expect(authed.user).toEqual(sampleUser);
    expect(authed.sessionExpiredReason).toBeNull();

    expect(selectAuthState({ auth: authed })).toEqual(authed);
    expect(selectAuthStatus({ auth: authed })).toBe("authenticated");
    expect(selectCurrentUser({ auth: authed })).toEqual(sampleUser);
    expect(selectIsAuthenticated({ auth: authed })).toBe(true);
    expect(selectUserRoles({ auth: authed })).toEqual(["operator"]);
    expect(selectUserPermissions({ auth: authed })).toEqual(["settings:read", "settings:write"]);
    expect(selectSessionExpiredReason({ auth: authed })).toBeNull();

    const cleared = authReducer(authed, clearAuthSession({ reason: "Session expired" }));
    expect(cleared.status).toBe("unauthenticated");
    expect(selectIsAuthenticated({ auth: cleared })).toBe(false);
    expect(selectUserRoles({ auth: cleared })).toEqual([]);
    expect(selectUserPermissions({ auth: cleared })).toEqual([]);
    expect(selectSessionExpiredReason({ auth: cleared })).toBe("Session expired");
  });
});
