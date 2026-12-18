import { describe, expect, it } from "vitest";
import { sanitizeRedirectPath } from "./auth-redirect";

describe("sanitizeRedirectPath", () => {
  it("allows internal paths and rejects protocol-relative or external URLs", () => {
    expect(sanitizeRedirectPath("/dashboard?tab=1")).toBe("/dashboard?tab=1");
    expect(sanitizeRedirectPath("/dashboard?tab=1", "/dashboard", "hi")).toBe(
      "/hi/dashboard?tab=1",
    );
    expect(sanitizeRedirectPath("//evil.com")).toBe("/dashboard");
    expect(sanitizeRedirectPath("https://evil.com")).toBe("/dashboard");
    expect(sanitizeRedirectPath("https://evil.com", "/dashboard", "es")).toBe("/es/dashboard");
    expect(sanitizeRedirectPath(undefined, "/home")).toBe("/home");
  });
});
