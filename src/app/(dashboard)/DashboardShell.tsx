"use client";

import { useEffect, type ReactNode } from "react";
import { DashboardLayout } from "@/components/layouts/DashboardLayout";
import { useAuth } from "@/features/auth";
import { setAuthenticatedUser, useAppDispatch } from "@/store";
import type { AuthUser } from "@/types";

export function DashboardShell({ user, children }: { user: AuthUser; children: ReactNode }) {
  const dispatch = useAppDispatch();
  const { logout } = useAuth();

  useEffect(() => {
    dispatch(setAuthenticatedUser(user));
  }, [dispatch, user]);

  return (
    <DashboardLayout user={user} onLogout={() => void logout()}>
      {children}
    </DashboardLayout>
  );
}
