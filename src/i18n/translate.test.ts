import { describe, expect, it } from "vitest";
import { defaultDictionary } from "./dictionaries";
import { createFormatters, createTranslator, interpolateMessage } from "./translate";

describe("i18n translate & formatters", () => {
  it("interpolates placeholders and preserves unknown tokens", () => {
    expect(interpolateMessage("Hello {name}, {count} items", { name: "Ada", count: 3 })).toBe(
      "Hello Ada, 3 items",
    );
    expect(interpolateMessage("Hello {missing}", { name: "Ada" })).toBe("Hello {missing}");
  });

  it("resolves nested keys and interpolates values via createTranslator", () => {
    const t = createTranslator(defaultDictionary);
    expect(t("auth.login.title")).toBe("Sign In");
    expect(t("dashboard.permissionsGranted", { count: 4 })).toBe("4 granted");
  });

  it("formats numbers, currencies, and dates per locale", () => {
    const enFmt = createFormatters("en");
    const hiFmt = createFormatters("hi");

    expect(enFmt.number(12500)).toBe("12,500");
    expect(hiFmt.number(12500)).toBe("12,500");
    expect(enFmt.currency(99.5, "USD")).toContain("99.50");
    expect(enFmt.date("2026-01-15T00:00:00.000Z", { year: "numeric", timeZone: "UTC" })).toBe(
      "2026",
    );
    expect(enFmt.relativeTime(-1, "day")).toMatch(/yesterday|1 day ago/i);
  });
});
