import { NextResponse, type NextRequest } from "next/server";
import { getServerEnv } from "@/config/env";
import {
  bffErrorResponse,
  extractSafeProxyContext,
  relayBackendResponse,
  sanitizeAuthPayload,
} from "@/lib/api/bff-helpers";
import { BACKEND_AUTH_ENDPOINTS } from "@/lib/api/endpoints";
import { serverRawRequest } from "@/lib/api/server-api-client";

interface IncomingRegisterPayload {
  name?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  password?: string;
}

function buildBackendRegisterPayload(rawBody: unknown): Record<string, unknown> {
  const input = (
    typeof rawBody === "object" && rawBody !== null ? rawBody : {}
  ) as IncomingRegisterPayload;

  let firstName = typeof input.firstName === "string" ? input.firstName.trim() : undefined;
  let lastName = typeof input.lastName === "string" ? input.lastName.trim() : undefined;

  if (!firstName && typeof input.name === "string" && input.name.trim()) {
    const parts = input.name.trim().split(/\s+/);
    firstName = parts[0];
    if (!lastName && parts.length > 1) {
      lastName = parts.slice(1).join(" ");
    }
  }

  return {
    ...(typeof input.email === "string" ? { email: input.email.trim() } : {}),
    ...(typeof input.password === "string" ? { password: input.password } : {}),
    ...(firstName ? { firstName } : {}),
    ...(lastName ? { lastName } : {}),
  };
}

export async function POST(request: NextRequest) {
  const { correlationId, cookieHeader } = extractSafeProxyContext(request);
  const env = getServerEnv();

  if (!env.BACKEND_SUPPORTS_CREDENTIALS_AUTH) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "NOT_IMPLEMENTED",
          message:
            "User registration is not implemented when BACKEND_SUPPORTS_CREDENTIALS_AUTH=false.",
          correlationId,
        },
      },
      { status: 501 },
    );
  }

  try {
    const rawBody = await request.json().catch(() => ({}));
    const raw = await serverRawRequest({
      method: "POST",
      path: BACKEND_AUTH_ENDPOINTS.REGISTER,
      body: buildBackendRegisterPayload(rawBody),
      cookieHeader,
      correlationId,
    });
    return relayBackendResponse(raw, sanitizeAuthPayload);
  } catch (error) {
    return bffErrorResponse(error, correlationId);
  }
}
