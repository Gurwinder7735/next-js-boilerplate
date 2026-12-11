import { NextResponse, type NextRequest } from "next/server";
import { HTTP_HEADERS } from "@/constants";

/**
 * Next.js 16 Proxy convention (replaces deprecated middleware.ts).
 *
 * SECURITY NOTE:
 * - This proxy NEVER treats the mere presence of a cookie as proof of authentication.
 * - Real session verification is enforced on the server in Server Components / layouts
 *   via requireServerSession() and in BFF Route Handlers against the backend.
 * - This proxy attaches correlation IDs and security headers consistently across routes.
 */
export function proxy(request: NextRequest) {
  const correlationId = request.headers.get(HTTP_HEADERS.CORRELATION_ID) || crypto.randomUUID();

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(HTTP_HEADERS.CORRELATION_ID, correlationId);

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  response.headers.set(HTTP_HEADERS.CORRELATION_ID, correlationId);
  response.headers.set("x-content-type-options", "nosniff");
  response.headers.set("x-frame-options", "DENY");
  response.headers.set("referrer-policy", "strict-origin-when-cross-origin");

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
