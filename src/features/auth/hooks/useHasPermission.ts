"use client";

import { hasAllPermissions, hasPermission } from "@/lib/auth";
import { selectCurrentUser, useAppSelector } from "@/store";
import type { AuthPermission } from "@/types";

export function useHasPermission(
  permissionOrList: AuthPermission | readonly AuthPermission[],
): boolean {
  const user = useAppSelector(selectCurrentUser);
  if (Array.isArray(permissionOrList)) {
    return hasAllPermissions(user, permissionOrList);
  }
  return hasPermission(user, permissionOrList as AuthPermission);
}
