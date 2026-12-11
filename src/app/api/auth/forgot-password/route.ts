import { NextResponse, type NextRequest } from "next/server";
import { getServerEnv } from "@/config/env";
import {
  bffErrorResponse,
  extractSafeProxyContext,
  relayBackendResponse,
} from "@/lib/api/bff-helpers";
import { BACKEND_AUTH_ENDPOINTS } from "@/lib/api/endpoints";
import { serverRawRequest } from "@/lib/api/server-api-client";

export async function POST(request: NextRequest) {
  const { correlationId, cookieHeader } = extractSafeProxyContext(request);
  const env = getServerEnv();

  if (!env.BACKEND_SUPPORTS_CREDENTIALS_AUTH) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "NOT_IMPLEMENTED",
          message: "Password recovery is not enabled when BACKEND_SUPPORTS_CREDENTIALS_AUTH=false.",
          correlationId,
        },
      },
      { status: 501 },
    );
  }

  try {
    const body = await request.json().catch(() => ({}));
    const raw = await serverRawRequest({
      method: "POST",
      path: BACKEND_AUTH_ENDPOINTS.FORGOT_PASSWORD,
      body,
      cookieHeader,
      correlationId,
    });
    return relayBackendResponse(raw);
  } catch (error) {
    return bffErrorResponse(error, correlationId);
  }
}
