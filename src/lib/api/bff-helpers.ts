import "server-only";

import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { getServerEnv } from "@/config/env";
import { AUTH_COOKIES, HTTP_HEADERS, MUTATING_HTTP_METHODS } from "@/constants";
import { AppError, normalizeHttpError, normalizeUnknownError } from "@/lib/errors";
import { createCorrelationId } from "@/lib/utils";
import type { RawBackendResponse } from "./server-api-client";

export interface ParsedCookieAttributes {
  name: string;
  value: string;
  httpOnly: boolean;
  sameSite: "lax" | "strict" | "none";
  path: string;
  maxAge?: number;
}

export function parseSetCookieHeader(raw: string): ParsedCookieAttributes | null {
  const parts = raw.split(";").map((part) => part.trim());
  const first = parts[0];
  if (!first) return null;

  const eqIdx = first.indexOf("=");
  if (eqIdx <= 0) return null;

  const name = first.slice(0, eqIdx).trim();
  const value = first.slice(eqIdx + 1).trim();

  let httpOnly = false;
  let sameSite: "lax" | "strict" | "none" = "lax";
  let path = "/";
  let maxAge: number | undefined;

  for (const attr of parts.slice(1)) {
    const lower = attr.toLowerCase();
    if (lower === "httponly") {
      httpOnly = true;
    } else if (lower.startsWith("samesite=")) {
      const val = lower.slice("samesite=".length);
      if (val === "strict" || val === "none" || val === "lax") {
        sameSite = val;
      }
    } else if (lower.startsWith("path=")) {
      path = attr.slice("path=".length) || "/";
    } else if (lower.startsWith("max-age=")) {
      const parsed = Number(attr.slice("max-age=".length));
      if (!Number.isNaN(parsed)) {
        maxAge = parsed;
      }
    }
  }

  return { name, value, httpOnly, sameSite, path, maxAge };
}

export function applyBackendCookies(
  response: NextResponse,
  setCookieHeaders: readonly string[],
): void {
  const env = getServerEnv();
  const isProd = env.NODE_ENV === "production";

  for (const raw of setCookieHeaders) {
    const parsed = parseSetCookieHeader(raw);
    if (!parsed) continue;

    response.cookies.set(parsed.name, parsed.value, {
      httpOnly: parsed.httpOnly,
      secure: isProd,
      sameSite: parsed.sameSite,
      path: parsed.path,
      ...(parsed.maxAge !== undefined ? { maxAge: parsed.maxAge } : {}),
    });
  }
}

export function clearAuthCookies(response: NextResponse): void {
  const env = getServerEnv();
  const isProd = env.NODE_ENV === "production";

  for (const cookieName of [
    AUTH_COOKIES.ACCESS_TOKEN,
    AUTH_COOKIES.REFRESH_TOKEN,
    AUTH_COOKIES.CSRF_TOKEN,
  ]) {
    response.cookies.set(cookieName, "", {
      httpOnly: cookieName !== AUTH_COOKIES.CSRF_TOKEN,
      secure: isProd,
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
  }
}

export function extractSafeProxyContext(request: NextRequest) {
  const correlationId = request.headers.get(HTTP_HEADERS.CORRELATION_ID) || createCorrelationId();
  const cookieHeader = request.headers.get("cookie") ?? undefined;
  const adminConfirmToken = request.headers.get(HTTP_HEADERS.ADMIN_CONFIRM) ?? undefined;

  return {
    correlationId,
    cookieHeader,
    adminConfirmToken,
  };
}

export function validateCsrfForMutation(request: NextRequest): NextResponse | null {
  if (!MUTATING_HTTP_METHODS.has(request.method.toUpperCase())) {
    return null;
  }

  const csrfCookie = request.cookies.get(AUTH_COOKIES.CSRF_TOKEN)?.value;
  if (!csrfCookie) {
    // Only enforce double-submit match when a CSRF session cookie has been issued
    return null;
  }

  const csrfHeader = request.headers.get(HTTP_HEADERS.CSRF_TOKEN);
  if (!csrfHeader) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "FORBIDDEN",
          message: "Missing CSRF token header.",
        },
      },
      { status: 403 },
    );
  }

  const cookieBuf = Buffer.from(csrfCookie, "utf8");
  const headerBuf = Buffer.from(csrfHeader, "utf8");
  const valid = cookieBuf.length === headerBuf.length && timingSafeEqual(cookieBuf, headerBuf);

  if (!valid) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "FORBIDDEN",
          message: "Invalid CSRF token.",
        },
      },
      { status: 403 },
    );
  }

  return null;
}

/**
 * Strips raw JWT / refresh tokens from relayed auth payloads so browser JS
 * relies strictly on HttpOnly BFF cookies.
 */
export function sanitizeAuthPayload(data: unknown): unknown {
  if (typeof data !== "object" || data === null) return data;
  const record = data as Record<string, unknown>;
  if (typeof record.data !== "object" || record.data === null || Array.isArray(record.data)) {
    return data;
  }
  const inner = { ...(record.data as Record<string, unknown>) };
  delete inner.accessToken;
  delete inner.refreshToken;
  return { ...record, data: inner };
}

export function relayBackendResponse(
  raw: RawBackendResponse,
  transformSuccessData?: (data: unknown) => unknown,
): NextResponse {
  if (raw.status >= 200 && raw.status < 300) {
    const body = transformSuccessData ? transformSuccessData(raw.data) : raw.data;
    const response = NextResponse.json(body, { status: raw.status });
    response.headers.set(HTTP_HEADERS.CORRELATION_ID, raw.correlationId);
    applyBackendCookies(response, raw.setCookieHeaders);
    return response;
  }

  const normalized = normalizeHttpError(raw.status, raw.data, raw.correlationId);
  const response = NextResponse.json(
    {
      success: false,
      error: {
        code: normalized.code,
        message: normalized.message,
        details: normalized.details,
        correlationId: normalized.correlationId,
      },
    },
    { status: normalized.status },
  );
  response.headers.set(HTTP_HEADERS.CORRELATION_ID, raw.correlationId);
  applyBackendCookies(response, raw.setCookieHeaders);
  return response;
}

export function bffErrorResponse(error: unknown, correlationId?: string): NextResponse {
  const normalized =
    error instanceof AppError ? error : normalizeUnknownError(error, correlationId);
  const response = NextResponse.json(
    {
      success: false,
      error: {
        code: normalized.code,
        message: normalized.message,
        details: normalized.details,
        correlationId: normalized.correlationId ?? correlationId,
      },
    },
    { status: normalized.status || 500 },
  );
  if (normalized.correlationId ?? correlationId) {
    response.headers.set(HTTP_HEADERS.CORRELATION_ID, (normalized.correlationId ?? correlationId)!);
  }
  return response;
}
