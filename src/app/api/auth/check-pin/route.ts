import { type NextRequest } from "next/server";
import {
  bffErrorResponse,
  extractSafeProxyContext,
  relayBackendResponse,
} from "@/lib/api/bff-helpers";
import { BACKEND_AUTH_ENDPOINTS } from "@/lib/api/endpoints";
import { serverRawRequest } from "@/lib/api/server-api-client";

export async function GET(request: NextRequest) {
  const { correlationId, cookieHeader } = extractSafeProxyContext(request);

  try {
    const raw = await serverRawRequest({
      method: "GET",
      path: BACKEND_AUTH_ENDPOINTS.CHECK_PIN,
      cookieHeader,
      correlationId,
    });
    return relayBackendResponse(raw);
  } catch (error) {
    return bffErrorResponse(error, correlationId);
  }
}
