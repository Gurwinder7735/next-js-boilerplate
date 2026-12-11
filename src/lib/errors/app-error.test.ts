import { describe, expect, it } from "vitest";
import {
  AppError,
  extractFieldValidationErrors,
  getUserFriendlyErrorMessage,
  normalizeHttpError,
  normalizeUnknownError,
} from "./app-error";

describe("app-error", () => {
  it("normalizes NestJS HttpExceptionFilter envelope with Zod details", () => {
    const err = normalizeHttpError(
      400,
      {
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Validation failed",
          details: { pin: ["PIN must be 4-6 digits"] },
          correlationId: "corr-123",
        },
      },
      "fallback-corr",
    );

    expect(err).toBeInstanceOf(AppError);
    expect(err.status).toBe(400);
    expect(err.code).toBe("VALIDATION_ERROR");
    expect(err.correlationId).toBe("corr-123");
    expect(err.retryable).toBe(false);
    expect(extractFieldValidationErrors(err)).toEqual({
      pin: "PIN must be 4-6 digits",
    });
  });

  it("maps standard HTTP statuses and retryable flags", () => {
    expect(normalizeHttpError(401).code).toBe("UNAUTHORIZED");
    expect(normalizeHttpError(403).code).toBe("FORBIDDEN");
    expect(normalizeHttpError(404).code).toBe("NOT_FOUND");
    expect(normalizeHttpError(409).code).toBe("CONFLICT");
    expect(normalizeHttpError(422).code).toBe("VALIDATION_ERROR");
    expect(normalizeHttpError(429).retryable).toBe(true);
    expect(normalizeHttpError(500).retryable).toBe(true);
    expect(normalizeHttpError(502).code).toBe("BAD_GATEWAY");
    expect(normalizeHttpError(503).code).toBe("SERVICE_UNAVAILABLE");
  });

  it("normalizes RTK Query network, timeout, parsing, and custom errors", () => {
    expect(normalizeUnknownError({ status: "FETCH_ERROR" }).code).toBe("NETWORK_ERROR");
    expect(normalizeUnknownError({ status: "TIMEOUT_ERROR" }).code).toBe("TIMEOUT_ERROR");
    expect(normalizeUnknownError({ status: "PARSING_ERROR", originalStatus: 502 }).code).toBe(
      "INVALID_RESPONSE",
    );
    expect(
      normalizeUnknownError({
        status: "CUSTOM_ERROR",
        data: { status: 403, code: "ADMIN_CONFIRM_REQUIRED", message: "Confirm", retryable: false },
      }).code,
    ).toBe("ADMIN_CONFIRM_REQUIRED");
  });

  it("handles abort errors and unknown errors without leaking raw objects", () => {
    const abortErr = new Error("Request aborted");
    abortErr.name = "AbortError";
    expect(normalizeUnknownError(abortErr).code).toBe("TIMEOUT_ERROR");
    expect(normalizeUnknownError("unexpected").code).toBe("UNKNOWN_ERROR");
    expect(getUserFriendlyErrorMessage(null, "Default message")).toBe("Default message");
  });
});
