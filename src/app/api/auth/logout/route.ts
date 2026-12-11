import { NextResponse, type NextRequest } from "next/server";
import {
  clearAuthCookies,
  extractSafeProxyContext,
  validateCsrfForMutation,
} from "@/lib/api/bff-helpers";
import { BACKEND_AUTH_ENDPOINTS } from "@/lib/api/endpoints";
import { serverRawRequest } from "@/lib/api/server-api-client";

/**
 * Revokes the upstream refresh token session when available and always clears
 * session cookies on the Next.js BFF origin.
 */
export async function POST(request: NextRequest) {
  const csrfError = validateCsrfForMutation(request);
  if (csrfError) return csrfError;

  const { correlationId, cookieHeader } = extractSafeProxyContext(request);
  const body = await request.json().catch(() => ({}));

  try {
    if (cookieHeader) {
      await serverRawRequest({
        method: "POST",
        path: BACKEND_AUTH_ENDPOINTS.LOGOUT,
        body,
        cookieHeader,
        correlationId,
      });
    }
  } catch {
    // Always clear browser cookies even if backend revocation is unreachable
  }

  const response = NextResponse.json({ success: true, data: { loggedOut: true } });
  clearAuthCookies(response);
  return response;
}
