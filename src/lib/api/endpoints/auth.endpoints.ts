/**
 * BFF endpoints exposed on the Next.js server (/api/auth/*).
 * Browser clients always call these same-origin routes rather than the backend directly.
 */
export const BFF_AUTH_ENDPOINTS = {
  VERIFY_PIN: "/auth/verify",
  SETUP_PIN: "/auth/setup",
  CHECK_PIN: "/auth/check-pin",
  REFRESH: "/auth/refresh",
  LOGOUT: "/auth/logout",
  ME: "/auth/me",
  LOGIN: "/auth/login",
  REGISTER: "/auth/register",
  FORGOT_PASSWORD: "/auth/forgot-password",
  RESET_PASSWORD: "/auth/reset-password",
  SESSIONS: "/proxy/auth/sessions",
} as const;

/**
 * Upstream NestJS backend auth paths (relative to /api/{API_VERSION}).
 * Used strictly on the server by BFF Route Handlers and serverApiClient.
 */
export const BACKEND_AUTH_ENDPOINTS = {
  VERIFY_PIN: "/auth/verify",
  SETUP_PIN: "/auth/setup",
  CHECK_PIN: "/auth/check-pin",
  REFRESH: "/auth/refresh",
  LOGOUT: "/auth/logout",
  LOCK: "/auth/lock",
  LOGIN: "/auth/login",
  REGISTER: "/auth/register",
  FORGOT_PASSWORD: "/auth/forgot-password",
  RESET_PASSWORD: "/auth/reset-password",
  VERIFY_EMAIL: "/auth/verify-email",
  RESEND_VERIFICATION: "/auth/resend-verification",
  SESSIONS: "/auth/sessions",
  ME: "/auth/me",
} as const;
