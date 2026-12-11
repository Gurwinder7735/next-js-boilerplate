import { clientEnv } from "./env";

export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  REGISTER: "/register",
  FORGOT_PASSWORD: "/forgot-password",
  DASHBOARD: "/dashboard",
} as const;

export const GUEST_ONLY_ROUTES: readonly string[] = [
  ROUTES.LOGIN,
  ROUTES.REGISTER,
  ROUTES.FORGOT_PASSWORD,
];

export const PROTECTED_ROUTE_PREFIXES: readonly string[] = [ROUTES.DASHBOARD];

export const APP_CONFIG = {
  name: clientEnv.NEXT_PUBLIC_APP_NAME,
  apiBaseUrl: clientEnv.NEXT_PUBLIC_API_BASE_URL,
  themePreset: clientEnv.NEXT_PUBLIC_THEME_PRESET,
  defaultRedirectAfterLogin: ROUTES.DASHBOARD,
  defaultRedirectAfterLogout: ROUTES.LOGIN,
} as const;
