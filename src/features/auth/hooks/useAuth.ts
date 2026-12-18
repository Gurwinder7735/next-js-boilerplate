"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { APP_CONFIG } from "@/config";
import { useI18n } from "@/i18n";
import {
  selectAuthStatus,
  selectCurrentUser,
  selectIsAuthenticated,
  selectSessionExpiredReason,
  useAppSelector,
} from "@/store";
import { useLogoutMutation } from "../api/auth.api";

export function useAuth() {
  const router = useRouter();
  const { localizeHref } = useI18n();
  const user = useAppSelector(selectCurrentUser);
  const status = useAppSelector(selectAuthStatus);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const sessionExpiredReason = useAppSelector(selectSessionExpiredReason);
  const [logoutMutation, { isLoading: isLoggingOut }] = useLogoutMutation();

  const logout = useCallback(async () => {
    await logoutMutation()
      .unwrap()
      .catch(() => undefined);
    router.replace(localizeHref(APP_CONFIG.defaultRedirectAfterLogout));
  }, [localizeHref, logoutMutation, router]);

  return {
    user,
    status,
    isAuthenticated,
    sessionExpiredReason,
    isLoggingOut,
    logout,
  };
}
