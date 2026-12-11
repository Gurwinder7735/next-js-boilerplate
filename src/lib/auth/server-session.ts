import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ROUTES } from "@/config/app.config";
import { getServerEnv } from "@/config/env";
import { AUTH_COOKIES } from "@/constants";
import { BACKEND_AUTH_ENDPOINTS, BACKEND_RESOURCE_ENDPOINTS } from "@/lib/api/endpoints";
import { serverApiClient } from "@/lib/api/server-api-client";
import { AppError } from "@/lib/errors";
import type { ApiSuccessResponse, AuthUser } from "@/types";

function buildCookieHeader(allCookies: ReadonlyArray<{ name: string; value: string }>): string {
  return allCookies.map((c) => `${c.name}=${c.value}`).join("; ");
}

/**
 * Verifies the user's current session against the backend on the server.
 *
 * SECURITY NOTE:
 * - Never trusts mere cookie presence as proof of authentication.
 * - Never calls the backend's unguarded GET /auth/validate endpoint.
 * - Verifies session by calling a real JwtAuthGuard-protected endpoint
 *   (/auth/me if enabled, otherwise /settings on the inspected backend).
 */
export async function getServerSession(): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(AUTH_COOKIES.ACCESS_TOKEN)?.value;
  if (!accessToken) {
    return null;
  }

  const cookieHeader = buildCookieHeader(cookieStore.getAll());
  const env = getServerEnv();

  try {
    if (env.BACKEND_HAS_ME_ENDPOINT) {
      const res = await serverApiClient.get<ApiSuccessResponse<AuthUser>>(
        BACKEND_AUTH_ENDPOINTS.ME,
        { cookieHeader },
      );
      return res.data;
    }

    // Inspected Milk-Dairy-Manager backend has no /auth/me; verify via JwtAuthGuard-protected /settings
    await serverApiClient.get<ApiSuccessResponse<unknown>>(BACKEND_RESOURCE_ENDPOINTS.SETTINGS, {
      cookieHeader,
    });

    return {
      id: "operator",
      displayName: "Authenticated Operator",
      roles: ["operator"],
      permissions: ["settings:read", "settings:write"],
      authMode: "pin",
    };
  } catch (error) {
    if (error instanceof AppError && error.status === 401) {
      return null;
    }
    // Propagate unexpected backend/network failures rather than silently spoofing session state
    throw error;
  }
}

/**
 * Enforces an authenticated server session for protected App Router pages/layouts.
 * Redirects to /login if unauthenticated or expired.
 */
export async function requireServerSession(redirectTo: string = ROUTES.LOGIN): Promise<AuthUser> {
  const user = await getServerSession();
  if (!user) {
    redirect(redirectTo);
  }
  return user;
}
