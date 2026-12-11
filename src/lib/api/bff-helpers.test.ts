// @vitest-environment node
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import {
  bffErrorResponse,
  parseSetCookieHeader,
  relayBackendResponse,
  sanitizeAuthPayload,
  validateCsrfForMutation,
} from "./bff-helpers";

describe("bff-helpers", () => {
  it("parses Set-Cookie header attributes accurately", () => {
    const parsed = parseSetCookieHeader(
      "access_token=jwt123; Max-Age=900; Path=/; HttpOnly; Secure; SameSite=Lax",
    );
    expect(parsed).toEqual({
      name: "access_token",
      value: "jwt123",
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 900,
    });
  });

  it("enforces double-submit CSRF validation on mutating requests when csrf_token cookie exists", () => {
    const badReq = new NextRequest("http://localhost:3000/api/proxy/settings", {
      method: "PATCH",
      headers: { cookie: "csrf_token=abc" },
    });
    expect(validateCsrfForMutation(badReq)?.status).toBe(403);

    const goodReq = new NextRequest("http://localhost:3000/api/proxy/settings", {
      method: "PATCH",
      headers: { cookie: "csrf_token=abc", "x-csrf-token": "abc" },
    });
    expect(validateCsrfForMutation(goodReq)).toBeNull();
  });

  it("relays success and normalized error responses with cookies", async () => {
    const okRes = relayBackendResponse({
      status: 200,
      data: { success: true },
      setCookieHeaders: ["csrf_token=xyz; Path=/; SameSite=Lax"],
      correlationId: "corr-ok",
    });
    expect(okRes.status).toBe(200);
    expect(okRes.headers.get("x-correlation-id")).toBe("corr-ok");

    const errRes = relayBackendResponse({
      status: 400,
      data: { success: false, error: { code: "VALIDATION_ERROR", message: "Bad input" } },
      setCookieHeaders: [],
      correlationId: "corr-err",
    });
    expect(errRes.status).toBe(400);
    expect(await errRes.json()).toMatchObject({
      success: false,
      error: { code: "VALIDATION_ERROR", message: "Bad input" },
    });

    const fallbackErr = bffErrorResponse(new Error("boom"), "corr-500");
    expect(fallbackErr.status).toBe(500);
  });

  it("strips raw accessToken and refreshToken from BFF relayed auth JSON payloads", () => {
    const sanitized = sanitizeAuthPayload({
      success: true,
      data: {
        user: { id: "u-1", email: "ada@example.com" },
        accessToken: "secret-access",
        refreshToken: "secret-refresh",
      },
    });
    expect(sanitized).toEqual({
      success: true,
      data: { user: { id: "u-1", email: "ada@example.com" } },
    });
  });
});
