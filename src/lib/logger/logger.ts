const SENSITIVE_KEYS = new Set([
  "accesstoken",
  "access_token",
  "refreshtoken",
  "refresh_token",
  "csrftoken",
  "csrf_token",
  "authorization",
  "cookie",
  "set-cookie",
  "pin",
  "confirmpin",
  "password",
  "confirmpassword",
  "x-admin-confirm",
  "internal_api_key",
  "token",
  "secret",
]);

function redactValue(value: unknown, depth = 0): unknown {
  if (depth > 4) return "[Truncated]";
  if (value === null || value === undefined) return value;
  if (Array.isArray(value)) {
    return value.map((item) => redactValue(item, depth + 1));
  }
  if (typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value)) {
      if (SENSITIVE_KEYS.has(key.toLowerCase())) {
        out[key] = "[REDACTED]";
      } else {
        out[key] = redactValue(val, depth + 1);
      }
    }
    return out;
  }
  return value;
}

export interface LogContext {
  correlationId?: string;
  [key: string]: unknown;
}

export const logger = {
  warn(message: string, context?: LogContext): void {
    console.warn(`[WARN] ${message}`, context ? redactValue(context) : "");
  },
  error(message: string, context?: LogContext): void {
    console.error(`[ERROR] ${message}`, context ? redactValue(context) : "");
  },
};

export { redactValue };
