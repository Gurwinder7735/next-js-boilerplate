import { describe, expect, it } from "vitest";
import { createCorrelationId, getBrowserCookie } from "./cookies";

describe("cookies and correlation utils", () => {
  it("reads decoded browser cookie values", () => {
    document.cookie = "csrf_token=token%20123; path=/";
    expect(getBrowserCookie("csrf_token")).toBe("token 123");
    expect(getBrowserCookie("missing_cookie")).toBeUndefined();
  });

  it("creates non-empty correlation IDs", () => {
    const id1 = createCorrelationId();
    const id2 = createCorrelationId();
    expect(id1.length).toBeGreaterThan(8);
    expect(id1).not.toBe(id2);
  });
});
