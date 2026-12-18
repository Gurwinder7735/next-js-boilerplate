import { ROUTES } from "@/config";
import { localizePath, type Locale } from "@/i18n";

/**
 * Prevents open-redirect vulnerabilities by allowing only relative internal paths.
 * When `locale` is provided, ensures the returned path carries that locale prefix.
 */
export function sanitizeRedirectPath(
  nextPath: string | null | undefined,
  fallback: string = ROUTES.DASHBOARD,
  locale?: Locale,
): string {
  const safePath =
    nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : fallback;

  return locale ? localizePath(safePath, locale) : safePath;
}
