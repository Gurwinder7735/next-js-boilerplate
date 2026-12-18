import { describe, expect, it } from "vitest";
import { SUPPORTED_LOCALES, getLocaleDirection, hasLocale } from "./config";
import { defaultDictionary, getDictionary } from "./dictionaries";

function flattenKeys(obj: Record<string, unknown>, prefix = ""): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "object" && value !== null && !Array.isArray(value)) {
      Object.assign(result, flattenKeys(value as Record<string, unknown>, fullKey));
    } else {
      result[fullKey] = String(value);
    }
  }
  return result;
}

function extractPlaceholders(template: string): string[] {
  return Array.from(template.matchAll(/\{(\w+)\}/g), (match) => match[1] ?? "").sort();
}

describe("i18n dictionaries", () => {
  it("validates supported locales and text directions", () => {
    expect(hasLocale("en")).toBe(true);
    expect(hasLocale("ar")).toBe(true);
    expect(hasLocale("xx")).toBe(false);
    expect(getLocaleDirection("en")).toBe("ltr");
    expect(getLocaleDirection("ar")).toBe("rtl");
  });

  it("ensures every locale dictionary matches en.json keys and interpolation placeholders", async () => {
    const baseline = flattenKeys(defaultDictionary as unknown as Record<string, unknown>);
    const baselineKeys = Object.keys(baseline).sort();

    for (const locale of SUPPORTED_LOCALES) {
      const dict = await getDictionary(locale);
      const flattened = flattenKeys(dict as unknown as Record<string, unknown>);
      expect(Object.keys(flattened).sort()).toEqual(baselineKeys);

      for (const key of baselineKeys) {
        expect(flattened[key]?.trim().length).toBeGreaterThan(0);
        expect(extractPlaceholders(flattened[key] ?? "")).toEqual(
          extractPlaceholders(baseline[key] ?? ""),
        );
      }
    }
  });
});
