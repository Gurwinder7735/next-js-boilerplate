import { describe, expect, it, vi } from "vitest";
import { logger, redactValue } from "./logger";

describe("logger", () => {
  it("redacts sensitive authentication fields recursively", () => {
    const input = {
      path: "/auth/verify",
      pin: "1234",
      nested: {
        access_token: "secret-jwt",
        refreshToken: "secret-refresh",
        cookie: "access_token=abc",
        safeField: "ok",
      },
      items: [{ password: "pw", label: "keep" }],
    };

    expect(redactValue(input)).toEqual({
      path: "/auth/verify",
      pin: "[REDACTED]",
      nested: {
        access_token: "[REDACTED]",
        refreshToken: "[REDACTED]",
        cookie: "[REDACTED]",
        safeField: "ok",
      },
      items: [{ password: "[REDACTED]", label: "keep" }],
    });
  });

  it("logs warnings and errors with redacted context", () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    logger.warn("Warn msg", { pin: "9999" });
    logger.error("Err msg", { token: "abc" });

    expect(warnSpy).toHaveBeenCalledWith("[WARN] Warn msg", { pin: "[REDACTED]" });
    expect(errSpy).toHaveBeenCalledWith("[ERROR] Err msg", { token: "[REDACTED]" });

    warnSpy.mockRestore();
    errSpy.mockRestore();
  });
});
