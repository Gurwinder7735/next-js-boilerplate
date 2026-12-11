import { type NextRequest } from "next/server";
import {
  bffErrorResponse,
  extractSafeProxyContext,
  relayBackendResponse,
} from "@/lib/api/bff-helpers";
import { BACKEND_AUTH_ENDPOINTS } from "@/lib/api/endpoints";
import { serverRawRequest } from "@/lib/api/server-api-client";

export async function POST(request: NextRequest) {
  const { correlationId, cookieHeader } = extractSafeProxyContext(request);

  try {
    const body = await request.json().catch(() => ({}));
    const raw = await serverRawRequest({
      method: "POST",
      path: BACKEND_AUTH_ENDPOINTS.VERIFY_PIN,
      body,
      cookieHeader,
      correlationId,
    });
    return relayBackendResponse(raw);
  } catch (error) {
    return bffErrorResponse(error, correlationId);
  }
}
