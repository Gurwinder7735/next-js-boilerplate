import { NextResponse, type NextRequest } from "next/server";
import { HTTP_HEADERS } from "@/constants";
import { LOCALE_COOKIE_NAME, getLocaleFromPathname, localizePath, negotiateLocale } from "@/i18n";

const PUBLIC_FILE_PATTERN = /\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml|json|css|js|woff2?)$/i;

function applySecurityAndCorrelationHeaders(response: NextResponse, correlationId: string): void {
  response.headers.set(HTTP_HEADERS.CORRELATION_ID, correlationId);
  response.headers.set("x-content-type-options", "nosniff");
  response.headers.set("x-frame-options", "DENY");
  response.headers.set("referrer-policy", "strict-origin-when-cross-origin");
}

function shouldBypassLocaleRouting(pathname: string): boolean {
  if (
    pathname.startsWith("/api/") ||
    pathname === "/api" ||
    pathname.startsWith("/_next/") ||
    pathname === "/favicon.ico" ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml"
  ) {
    return true;
  }

  return PUBLIC_FILE_PATTERN.test(pathname);
}

/**
 * Next.js 16 Proxy convention (replaces deprecated middleware.ts).
 *
 * SECURITY NOTE:
 * - This proxy NEVER treats the mere presence of a cookie as proof of authentication.
 * - Real session verification is enforced on the server in Server Components / layouts
 *   via requireServerSession() and in BFF Route Handlers against the backend.
 * - This proxy handles locale negotiation/redirection for page routes and attaches
 *   correlation IDs and security headers consistently across all routes.
 */
export function proxy(request: NextRequest) {
  const correlationId = request.headers.get(HTTP_HEADERS.CORRELATION_ID) || crypto.randomUUID();
  const { pathname, search } = request.nextUrl;

  if (!shouldBypassLocaleRouting(pathname)) {
    const pathnameLocale = getLocaleFromPathname(pathname);

    if (!pathnameLocale) {
      const targetLocale = negotiateLocale({
        pathname,
        cookieLocale: request.cookies.get(LOCALE_COOKIE_NAME)?.value,
        acceptLanguage: request.headers.get(HTTP_HEADERS.ACCEPT_LANGUAGE),
      });

      const redirectUrl = new URL(localizePath(`${pathname}${search}`, targetLocale), request.url);
      const redirectResponse = NextResponse.redirect(redirectUrl);
      applySecurityAndCorrelationHeaders(redirectResponse, correlationId);
      return redirectResponse;
    }

    const requestHeaders = new Headers(request.headers);
    requestHeaders.set(HTTP_HEADERS.CORRELATION_ID, correlationId);
    requestHeaders.set(HTTP_HEADERS.LOCALE, pathnameLocale);

    const response = NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });

    applySecurityAndCorrelationHeaders(response, correlationId);
    return response;
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(HTTP_HEADERS.CORRELATION_ID, correlationId);

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  applySecurityAndCorrelationHeaders(response, correlationId);
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
