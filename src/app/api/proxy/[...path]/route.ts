import { NextResponse, type NextRequest } from "next/server";
import {
  bffErrorResponse,
  extractSafeProxyContext,
  relayBackendResponse,
  validateCsrfForMutation,
} from "@/lib/api/bff-helpers";
import { serverRawRequest } from "@/lib/api/server-api-client";

interface ProxyRouteContext {
  params: Promise<{ path: string[] }>;
}

function buildSafeUpstreamPath(segments: string[]): string | null {
  if (segments.length === 0) return null;
  for (const segment of segments) {
    if (!segment || segment === "." || segment === ".." || segment.includes("\\")) {
      return null;
    }
  }
  return `/${segments.join("/")}`;
}

async function handleProxy(
  request: NextRequest,
  context: ProxyRouteContext,
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
) {
  const csrfError = validateCsrfForMutation(request);
  if (csrfError) return csrfError;

  const { correlationId, cookieHeader, adminConfirmToken } = extractSafeProxyContext(request);
  const { path } = await context.params;
  const upstreamPath = buildSafeUpstreamPath(path);

  if (!upstreamPath) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "BAD_REQUEST",
          message: "Invalid proxy target path.",
          correlationId,
        },
      },
      { status: 400 },
    );
  }

  const params: Record<string, string> = {};
  request.nextUrl.searchParams.forEach((val, key) => {
    params[key] = val;
  });

  let body: unknown;
  if (method !== "GET" && method !== "DELETE") {
    const rawText = await request.text();
    if (rawText) {
      try {
        body = JSON.parse(rawText);
      } catch {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "BAD_REQUEST",
              message: "Invalid JSON request body.",
              correlationId,
            },
          },
          { status: 400 },
        );
      }
    }
  }

  try {
    const raw = await serverRawRequest({
      method,
      path: upstreamPath,
      body,
      params,
      cookieHeader,
      correlationId,
      adminConfirmToken,
    });
    return relayBackendResponse(raw);
  } catch (error) {
    return bffErrorResponse(error, correlationId);
  }
}

export async function GET(request: NextRequest, context: ProxyRouteContext) {
  return handleProxy(request, context, "GET");
}

export async function POST(request: NextRequest, context: ProxyRouteContext) {
  return handleProxy(request, context, "POST");
}

export async function PUT(request: NextRequest, context: ProxyRouteContext) {
  return handleProxy(request, context, "PUT");
}

export async function PATCH(request: NextRequest, context: ProxyRouteContext) {
  return handleProxy(request, context, "PATCH");
}

export async function DELETE(request: NextRequest, context: ProxyRouteContext) {
  return handleProxy(request, context, "DELETE");
}
