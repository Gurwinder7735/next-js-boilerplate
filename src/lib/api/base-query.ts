import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { AUTH_COOKIES, HTTP_HEADERS, MUTATING_HTTP_METHODS } from "@/constants";
import { createCorrelationId, getBrowserCookie } from "@/lib/utils";
import { API_CONFIG } from "./api.constants";

export function createBaseQuery(baseUrl: string = API_CONFIG.baseUrl) {
  const resolvedBaseUrl =
    baseUrl.startsWith("/") &&
    typeof window !== "undefined" &&
    window.location?.origin &&
    window.location.origin !== "null"
      ? `${window.location.origin}${baseUrl}`
      : baseUrl;

  return fetchBaseQuery({
    baseUrl: resolvedBaseUrl,
    credentials: "include",
    timeout: API_CONFIG.defaultTimeoutMs,
    prepareHeaders: (headers, api) => {
      if (!headers.has(HTTP_HEADERS.CORRELATION_ID)) {
        headers.set(HTTP_HEADERS.CORRELATION_ID, createCorrelationId());
      }
      if (!headers.has(HTTP_HEADERS.ACCEPT)) {
        headers.set(HTTP_HEADERS.ACCEPT, "application/json");
      }

      // Attach double-submit CSRF token on mutating client calls
      const method = typeof (api as { type?: string }).type === "string" ? undefined : undefined;
      void method;

      const csrfToken = getBrowserCookie(AUTH_COOKIES.CSRF_TOKEN);
      if (csrfToken && !headers.has(HTTP_HEADERS.CSRF_TOKEN)) {
        headers.set(HTTP_HEADERS.CSRF_TOKEN, csrfToken);
      }

      return headers;
    },
  });
}

export function isMutatingRequest(args: string | { method?: string }): boolean {
  if (typeof args === "string") return false;
  const method = (args.method ?? "GET").toUpperCase();
  return MUTATING_HTTP_METHODS.has(method);
}
