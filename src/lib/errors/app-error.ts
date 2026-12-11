import type { ApiErrorEnvelope, AppErrorCode, AppErrorPayload } from "@/types";

export class AppError extends Error implements AppErrorPayload {
  readonly status: number;
  readonly code: AppErrorCode | (string & {});
  readonly details?: Record<string, string[]>;
  readonly correlationId?: string;
  readonly retryable: boolean;

  constructor(payload: AppErrorPayload) {
    super(payload.message);
    this.name = "AppError";
    this.status = payload.status;
    this.code = payload.code;
    this.details = payload.details;
    this.correlationId = payload.correlationId;
    this.retryable = payload.retryable;
  }

  toJSON(): AppErrorPayload {
    return {
      status: this.status,
      code: this.code,
      message: this.message,
      details: this.details,
      correlationId: this.correlationId,
      retryable: this.retryable,
    };
  }
}

const DEFAULT_STATUS_MAP: Record<
  number,
  { code: AppErrorCode; message: string; retryable: boolean }
> = {
  400: { code: "BAD_REQUEST", message: "The request was invalid.", retryable: false },
  401: { code: "UNAUTHORIZED", message: "Authentication is required.", retryable: false },
  403: {
    code: "FORBIDDEN",
    message: "You do not have permission to perform this action.",
    retryable: false,
  },
  404: { code: "NOT_FOUND", message: "The requested resource was not found.", retryable: false },
  409: {
    code: "CONFLICT",
    message: "The request conflicted with the current state.",
    retryable: false,
  },
  422: {
    code: "VALIDATION_ERROR",
    message: "Validation failed. Please review your input.",
    retryable: false,
  },
  429: {
    code: "RATE_LIMITED",
    message: "Too many requests. Please wait and try again.",
    retryable: true,
  },
  500: { code: "INTERNAL_ERROR", message: "An unexpected server error occurred.", retryable: true },
  501: {
    code: "NOT_IMPLEMENTED",
    message: "This capability is not implemented on the backend.",
    retryable: false,
  },
  502: {
    code: "BAD_GATEWAY",
    message: "Upstream service is temporarily unreachable.",
    retryable: true,
  },
  503: {
    code: "SERVICE_UNAVAILABLE",
    message: "Service is temporarily unavailable.",
    retryable: true,
  },
};

function isApiErrorEnvelope(data: unknown): data is ApiErrorEnvelope {
  if (typeof data !== "object" || data === null) return false;
  const candidate = data as Partial<ApiErrorEnvelope>;
  return (
    candidate.success === false &&
    typeof candidate.error === "object" &&
    candidate.error !== null &&
    typeof candidate.error.message === "string"
  );
}

function normalizeDetails(raw: unknown): Record<string, string[]> | undefined {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return undefined;
  const result: Record<string, string[]> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (Array.isArray(value)) {
      result[key] = value.map(String);
    } else if (typeof value === "string") {
      result[key] = [value];
    }
  }
  return Object.keys(result).length > 0 ? result : undefined;
}

export function normalizeHttpError(
  status: number,
  data?: unknown,
  correlationId?: string,
): AppError {
  const fallback = DEFAULT_STATUS_MAP[status] ?? {
    code: status >= 500 ? "INTERNAL_ERROR" : "BAD_REQUEST",
    message: status >= 500 ? "An unexpected server error occurred." : "Request failed.",
    retryable: status >= 500 || status === 429,
  };

  if (isApiErrorEnvelope(data)) {
    return new AppError({
      status,
      code: data.error.code || fallback.code,
      message: data.error.message || fallback.message,
      details: normalizeDetails(data.error.details),
      correlationId: data.error.correlationId ?? correlationId,
      retryable: fallback.retryable,
    });
  }

  if (typeof data === "object" && data !== null && "message" in data) {
    const msg = (data as { message?: unknown }).message;
    const messageText = Array.isArray(msg)
      ? msg.map(String).join(", ")
      : typeof msg === "string"
        ? msg
        : fallback.message;

    return new AppError({
      status,
      code: fallback.code,
      message: messageText,
      correlationId,
      retryable: fallback.retryable,
    });
  }

  return new AppError({
    status,
    code: fallback.code,
    message: fallback.message,
    correlationId,
    retryable: fallback.retryable,
  });
}

export function normalizeUnknownError(error: unknown, correlationId?: string): AppError {
  if (error instanceof AppError) {
    return error;
  }

  if (typeof error === "object" && error !== null) {
    const record = error as Record<string, unknown>;

    // RTK Query FetchBaseQueryError shape: { status: number | 'FETCH_ERROR' | 'PARSING_ERROR' | 'TIMEOUT_ERROR' | 'CUSTOM_ERROR', data?, error? }
    if ("status" in record) {
      const status = record.status;
      if (typeof status === "number") {
        return normalizeHttpError(status, record.data, correlationId);
      }
      if (status === "TIMEOUT_ERROR") {
        return new AppError({
          status: 408,
          code: "TIMEOUT_ERROR",
          message: "The request timed out. Please try again.",
          correlationId,
          retryable: true,
        });
      }
      if (status === "FETCH_ERROR") {
        return new AppError({
          status: 0,
          code: "NETWORK_ERROR",
          message: "Unable to connect to the server. Check your connection.",
          correlationId,
          retryable: true,
        });
      }
      if (status === "PARSING_ERROR") {
        return new AppError({
          status: typeof record.originalStatus === "number" ? record.originalStatus : 502,
          code: "INVALID_RESPONSE",
          message: "Received an invalid response from the server.",
          correlationId,
          retryable: false,
        });
      }
      if (status === "CUSTOM_ERROR" && record.data && typeof record.data === "object") {
        const payload = record.data as Partial<AppErrorPayload>;
        if (typeof payload.message === "string" && typeof payload.code === "string") {
          return new AppError({
            status: payload.status ?? 500,
            code: payload.code,
            message: payload.message,
            details: payload.details,
            correlationId: payload.correlationId ?? correlationId,
            retryable: payload.retryable ?? false,
          });
        }
      }
    }

    // Standard Error / Axios-like error with code
    if (error instanceof Error) {
      const lowerName = error.name.toLowerCase();
      if (lowerName.includes("abort") || lowerName.includes("timeout")) {
        return new AppError({
          status: 408,
          code: "TIMEOUT_ERROR",
          message: "The request timed out. Please try again.",
          correlationId,
          retryable: true,
        });
      }
    }
  }

  return new AppError({
    status: 500,
    code: "UNKNOWN_ERROR",
    message: "An unexpected error occurred. Please try again.",
    correlationId,
    retryable: false,
  });
}

export function getUserFriendlyErrorMessage(
  error: unknown,
  fallback = "Something went wrong.",
): string {
  if (!error) return fallback;
  const normalized = normalizeUnknownError(error);
  return normalized.message || fallback;
}

export function extractFieldValidationErrors(error: unknown): Record<string, string> {
  const normalized = normalizeUnknownError(error);
  if (!normalized.details) return {};
  const fields: Record<string, string> = {};
  for (const [field, messages] of Object.entries(normalized.details)) {
    if (messages[0]) {
      fields[field] = messages[0];
    }
  }
  return fields;
}
