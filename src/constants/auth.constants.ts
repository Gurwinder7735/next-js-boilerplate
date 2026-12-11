export const AUTH_COOKIES = {
  ACCESS_TOKEN: "access_token",
  REFRESH_TOKEN: "refresh_token",
  CSRF_TOKEN: "csrf_token",
} as const;

export const AUTH_CHANNEL_NAME = "app_auth_sync_channel";

export const AUTH_STORAGE_EVENT_KEY = "app_auth_sync_event";

/**
 * Paths that must never trigger an automatic refresh attempt on 401
 * to avoid infinite loops or masking invalid-credential errors.
 */
export const AUTH_NO_REFRESH_PATHS: readonly string[] = [
  "/auth/verify",
  "/auth/setup",
  "/auth/refresh",
  "/auth/login",
  "/auth/register",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/auth/logout",
];
