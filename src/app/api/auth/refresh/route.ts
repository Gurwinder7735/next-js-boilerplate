import { type NextRequest } from "next/server";
import {
  bffErrorResponse,
  clearAuthCookies,
  extractSafeProxyContext,
  relayBackendResponse,
  sanitizeAuthPayload,
  validateCsrfForMutation,
} from "@/lib/api/bff-helpers";
import { BACKEND_AUTH_ENDPOINTS } from "@/lib/api/endpoints";
import { serverRawRequest } from "@/lib/api/server-api-client";

export async function POST(request: NextRequest) {
  const csrfError = validateCsrfForMutation(request);
  if (csrfError) return csrfError;

  const { correlationId, cookieHeader } = extractSafeProxyContext(request);

  try {
    const raw = await serverRawRequest({
      method: "POST",
      path: BACKEND_AUTH_ENDPOINTS.REFRESH,
      body: {},
      cookieHeader,
      correlationId,
    });
    const response = relayBackendResponse(raw, sanitizeAuthPayload);
    if (raw.status === 401) {
      clearAuthCookies(response);
    }
    return response;
  } catch (error) {
    return bffErrorResponse(error, correlationId);
  }
}
