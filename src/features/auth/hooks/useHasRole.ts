"use client";

import { hasAnyRole, hasRole } from "@/lib/auth";
import { selectCurrentUser, useAppSelector } from "@/store";
import type { AuthRole } from "@/types";

export function useHasRole(roleOrRoles: AuthRole | readonly AuthRole[]): boolean {
  const user = useAppSelector(selectCurrentUser);
  if (Array.isArray(roleOrRoles)) {
    return hasAnyRole(user, roleOrRoles);
  }
  return hasRole(user, roleOrRoles as AuthRole);
}
