import { describe, expect, it } from "vitest";
import type { AuthUser } from "@/types";
import { hasAllPermissions, hasAnyRole, hasPermission, hasRole } from "./rbac";

const user: AuthUser = {
  id: "u1",
  displayName: "Operator",
  roles: ["operator"],
  permissions: ["settings:read", "settings:write"],
  authMode: "pin",
};

describe("rbac helpers", () => {
  it("checks roles and permissions accurately", () => {
    expect(hasRole(user, "operator")).toBe(true);
    expect(hasRole(user, "admin")).toBe(false);
    expect(hasRole(null, "operator")).toBe(false);

    expect(hasAnyRole(user, ["admin", "operator"])).toBe(true);
    expect(hasAnyRole(user, [])).toBe(false);

    expect(hasPermission(user, "settings:read")).toBe(true);
    expect(hasPermission(user, "audit:read")).toBe(false);
    expect(hasAllPermissions(user, ["settings:read", "settings:write"])).toBe(true);
    expect(hasAllPermissions(user, ["settings:read", "audit:read"])).toBe(false);
    expect(hasAllPermissions(null, ["settings:read"])).toBe(false);
  });
});
