import { describe, expect, it } from "vitest";
import {
  getLocaleFromPathname,
  localizePath,
  matchSupportedLocale,
  negotiateLocale,
  parseAcceptLanguage,
  stripLocaleFromPathname,
} from "./routing";

describe("i18n routing", () => {
  it("parses Accept-Language headers ordered by q-value", () => {
    expect(parseAcceptLanguage("es-MX,es;q=0.8,hi-IN;q=0.9,en;q=0.7")).toEqual([
      "es-mx",
      "hi-in",
      "es",
      "en",
    ]);
    expect(parseAcceptLanguage(undefined)).toEqual([]);
  });

  it("matches supported exact and base subtag locales with fallback to default", () => {
    expect(matchSupportedLocale(["hi-in", "en-us"])).toBe("hi");
    expect(matchSupportedLocale(["ar-eg", "en"])).toBe("ar");
    expect(matchSupportedLocale(["de-de", "ja"])).toBe("en");
  });

  it("negotiates locale in priority order: pathname > cookie > Accept-Language > default", () => {
    expect(
      negotiateLocale({
        pathname: "/es/dashboard",
        cookieLocale: "hi",
        acceptLanguage: "ar",
      }),
    ).toBe("es");

    expect(
      negotiateLocale({
        pathname: "/dashboard",
        cookieLocale: "hi",
        acceptLanguage: "ar",
      }),
    ).toBe("hi");

    expect(
      negotiateLocale({
        pathname: "/dashboard",
        cookieLocale: "xx",
        acceptLanguage: "ar-SA,en;q=0.8",
      }),
    ).toBe("ar");

    expect(negotiateLocale({ pathname: "/dashboard" })).toBe("en");
  });

  it("extracts, strips, and localizes pathnames cleanly", () => {
    expect(getLocaleFromPathname("/hi/dashboard")).toBe("hi");
    expect(getLocaleFromPathname("/dashboard")).toBeNull();

    expect(stripLocaleFromPathname("/hi/dashboard")).toBe("/dashboard");
    expect(stripLocaleFromPathname("/hi")).toBe("/");
    expect(stripLocaleFromPathname("/dashboard")).toBe("/dashboard");

    expect(localizePath("/", "hi")).toBe("/hi");
    expect(localizePath("/dashboard?tab=1#top", "es")).toBe("/es/dashboard?tab=1#top");
    expect(localizePath("/en/dashboard", "ar")).toBe("/ar/dashboard");
    expect(localizePath("/api/auth/me", "hi")).toBe("/api/auth/me");
    expect(localizePath("https://example.com/test", "hi")).toBe("https://example.com/test");
  });
});
