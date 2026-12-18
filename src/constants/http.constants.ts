export const HTTP_HEADERS = {
  CORRELATION_ID: "x-correlation-id",
  CSRF_TOKEN: "x-csrf-token",
  ADMIN_CONFIRM: "x-admin-confirm",
  CONTENT_TYPE: "content-type",
  ACCEPT: "accept",
  ACCEPT_LANGUAGE: "accept-language",
  LOCALE: "x-locale",
} as const;

export const SAFE_FORWARD_REQUEST_HEADERS: readonly string[] = [
  "cookie",
  "content-type",
  "accept",
  "accept-language",
  "x-correlation-id",
  "x-admin-confirm",
];

export const MUTATING_HTTP_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export const DEFAULT_REQUEST_TIMEOUT_MS = 10_000;
