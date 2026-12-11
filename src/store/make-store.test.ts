import { describe, expect, it } from "vitest";
import { makeStore } from "./make-store";
import { selectIsAuthenticated, setAuthenticatedUser } from "./slices/auth";

describe("makeStore", () => {
  it("creates isolated store instances per call", () => {
    const storeA = makeStore();
    const storeB = makeStore();

    storeA.dispatch(
      setAuthenticatedUser({
        id: "1",
        displayName: "Ada",
        roles: ["admin"],
        permissions: ["settings:read", "settings:write"],
        authMode: "credentials",
      }),
    );

    expect(selectIsAuthenticated(storeA.getState())).toBe(true);
    expect(selectIsAuthenticated(storeB.getState())).toBe(false);
  });
});
