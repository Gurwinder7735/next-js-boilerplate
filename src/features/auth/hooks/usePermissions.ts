"use client";

import { selectUserPermissions, selectUserRoles, useAppSelector } from "@/store";

export function usePermissions() {
  const roles = useAppSelector(selectUserRoles);
  const permissions = useAppSelector(selectUserPermissions);
  return { roles, permissions };
}
