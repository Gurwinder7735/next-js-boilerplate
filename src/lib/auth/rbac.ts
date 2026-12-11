import type { AuthPermission, AuthRole, AuthUser } from "@/types";

export function hasRole(user: AuthUser | null | undefined, role: AuthRole): boolean {
  if (!user) return false;
  return user.roles.includes(role);
}

export function hasAnyRole(user: AuthUser | null | undefined, roles: readonly AuthRole[]): boolean {
  if (!user || roles.length === 0) return false;
  return roles.some((role) => user.roles.includes(role));
}

export function hasPermission(
  user: AuthUser | null | undefined,
  permission: AuthPermission,
): boolean {
  if (!user) return false;
  return user.permissions.includes(permission);
}

export function hasAllPermissions(
  user: AuthUser | null | undefined,
  permissions: readonly AuthPermission[],
): boolean {
  if (!user) return false;
  return permissions.every((permission) => user.permissions.includes(permission));
}
