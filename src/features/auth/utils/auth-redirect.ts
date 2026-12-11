import { ROUTES } from "@/config";

/**
 * Prevents open-redirect vulnerabilities by allowing only relative internal paths.
 */
export function sanitizeRedirectPath(
  nextPath: string | null | undefined,
  fallback: string = ROUTES.DASHBOARD,
): string {
  if (!nextPath) return fallback;
  if (!nextPath.startsWith("/") || nextPath.startsWith("//")) {
    return fallback;
  }
  return nextPath;
}
