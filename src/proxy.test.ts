// @vitest-environment node
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { HTTP_HEADERS } from "@/constants";
import { LOCALE_COOKIE_NAME } from "@/i18n";
import { proxy } from "./proxy";

describe("proxy localization & headers", () => {
  it("redirects unlocalized page requests using Accept-Language and preserves query string", () => {
    const request = new NextRequest("http://localhost:3000/dashboard?tab=overview", {
      headers: {
        "accept-language": "hi-IN,hi;q=0.9,en;q=0.8",
      },
    });

    const response = proxy(request);
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      "http://localhost:3000/hi/dashboard?tab=overview",
    );
    expect(response.headers.get(HTTP_HEADERS.CORRELATION_ID)).toBeTruthy();
    expect(response.headers.get("x-frame-options")).toBe("DENY");
  });

  it("prefers NEXT_LOCALE cookie over Accept-Language on unlocalized requests", () => {
    const request = new NextRequest("http://localhost:3000/login", {
      headers: {
        cookie: `${LOCALE_COOKIE_NAME}=es`,
        "accept-language": "hi-IN,en;q=0.8",
      },
    });

    const response = proxy(request);
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("http://localhost:3000/es/login");
  });

  it("passes through localized page requests and never redirects /api routes", () => {
    const localizedRequest = new NextRequest("http://localhost:3000/ar/dashboard");
    const localizedResponse = proxy(localizedRequest);
    expect(localizedResponse.status).toBe(200);
    expect(localizedResponse.headers.get("location")).toBeNull();

    const apiRequest = new NextRequest("http://localhost:3000/api/auth/me");
    const apiResponse = proxy(apiRequest);
    expect(apiResponse.status).toBe(200);
    expect(apiResponse.headers.get("location")).toBeNull();
    expect(apiResponse.headers.get(HTTP_HEADERS.CORRELATION_ID)).toBeTruthy();
  });
});
