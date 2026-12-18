import type { IconName } from "@workspace/ui-components";
import { stripLocaleFromPathname, type TranslationKey } from "@/i18n";
import type { AuthPermission, AuthRole } from "@/types";
import { ROUTES } from "./app.config";

export interface AppNavChildItem {
  label: string;
  labelKey?: TranslationKey;
  href: string;
  permissions?: readonly AuthPermission[];
  roles?: readonly AuthRole[];
}

export interface AppNavItem {
  label: string;
  labelKey?: TranslationKey;
  href: string;
  icon: IconName;
  badge?: string | number;
  badgeTone?: "primary" | "neutral" | "success" | "warning" | "error";
  permissions?: readonly AuthPermission[];
  roles?: readonly AuthRole[];
  children?: readonly AppNavChildItem[];
}

export interface AppNavSection {
  title?: string;
  titleKey?: TranslationKey;
  items: readonly AppNavItem[];
}

/**
 * Single source of truth for Dashboard sidebar & mobile drawer navigation.
 * Keep synced with `design/navigation-map.md` and `PROTECTED_ROUTE_PREFIXES` in `app.config.ts`.
 */
export const APP_NAVIGATION: readonly AppNavSection[] = [
  {
    title: "Workspace",
    titleKey: "nav.workspaceSection",
    items: [
      {
        label: "Dashboard",
        labelKey: "nav.dashboard",
        href: ROUTES.DASHBOARD,
        icon: "dashboard",
      },
    ],
  },
];

/**
 * Matches exact routes and nested detail/edit child routes cleanly without over-matching root `/`.
 * Strips any leading locale segment before comparing so navigation highlighting works across locales.
 */
export function isActiveNavRoute(pathname: string, href: string): boolean {
  if (!pathname) return false;
  const normalizedPath = stripLocaleFromPathname(pathname);
  const normalizedHref = stripLocaleFromPathname(href);

  if (normalizedHref === "/" || normalizedHref === ROUTES.DASHBOARD) {
    return normalizedPath === normalizedHref;
  }
  return normalizedPath === normalizedHref || normalizedPath.startsWith(`${normalizedHref}/`);
}
