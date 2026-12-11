"use client";

import type { ReactNode } from "react";
import { hasAnyRole, hasAllPermissions } from "@/lib/auth";
import { selectCurrentUser, useAppSelector } from "@/store";
import type { AuthPermission, AuthRole } from "@/types";

export interface PermissionGateProps {
  roles?: readonly AuthRole[];
  permissions?: readonly AuthPermission[];
  fallback?: ReactNode;
  children: ReactNode;
}

export function PermissionGate({
  roles,
  permissions,
  fallback = null,
  children,
}: PermissionGateProps) {
  const user = useAppSelector(selectCurrentUser);

  const roleAllowed = !roles || roles.length === 0 || hasAnyRole(user, roles);
  const permAllowed =
    !permissions || permissions.length === 0 || hasAllPermissions(user, permissions);

  if (!roleAllowed || !permAllowed) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
