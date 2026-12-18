import { DEFAULT_LOCALE, hasLocale, type Locale } from "./config";

interface LanguagePreference {
  tag: string;
  quality: number;
}

/**
 * Parses an HTTP `Accept-Language` header into tags ordered by preference quality.
 */
export function parseAcceptLanguage(header: string | null | undefined): string[] {
  if (!header) return [];

  const parsed: LanguagePreference[] = header
    .split(",")
    .map((part) => {
      const [rawTag, ...params] = part.trim().split(";");
      const tag = rawTag?.trim().toLowerCase() ?? "";
      let quality = 1;

      for (const param of params) {
        const [key, value] = param.trim().split("=");
        if (key?.toLowerCase() === "q" && value) {
          const num = Number(value);
          if (!Number.isNaN(num) && num >= 0 && num <= 1) {
            quality = num;
          }
        }
      }

      return { tag, quality };
    })
    .filter((entry) => entry.tag.length > 0 && entry.tag !== "*" && entry.quality > 0);

  parsed.sort((a, b) => b.quality - a.quality);
  return parsed.map((entry) => entry.tag);
}

/**
 * Matches an ordered list of BCP-47 language tags against supported locales.
 */
export function matchSupportedLocale(candidates: readonly string[]): Locale {
  for (const candidate of candidates) {
    const normalized = candidate.toLowerCase();
    if (hasLocale(normalized)) {
      return normalized;
    }

    const baseLang = normalized.split("-")[0];
    if (hasLocale(baseLang)) {
      return baseLang;
    }
  }

  return DEFAULT_LOCALE;
}

/**
 * Resolves the best locale from pathname, persisted cookie, and `Accept-Language`.
 */
export function negotiateLocale(options: {
  pathname?: string | null;
  cookieLocale?: string | null;
  acceptLanguage?: string | null;
}): Locale {
  const pathLocale = options.pathname ? getLocaleFromPathname(options.pathname) : null;
  if (pathLocale) {
    return pathLocale;
  }

  if (hasLocale(options.cookieLocale)) {
    return options.cookieLocale;
  }

  const headerLanguages = parseAcceptLanguage(options.acceptLanguage);
  if (headerLanguages.length > 0) {
    return matchSupportedLocale(headerLanguages);
  }

  return DEFAULT_LOCALE;
}

/**
 * Extracts a supported locale prefix from a pathname, or `null` if absent.
 */
export function getLocaleFromPathname(pathname: string): Locale | null {
  if (!pathname.startsWith("/")) return null;
  const firstSegment = pathname.slice(1).split("/")[0];
  return hasLocale(firstSegment) ? firstSegment : null;
}

/**
 * Removes a leading supported locale segment from a pathname (e.g. `/hi/dashboard` -> `/dashboard`).
 */
export function stripLocaleFromPathname(pathname: string): string {
  const locale = getLocaleFromPathname(pathname);
  if (!locale) return pathname || "/";

  const rest = pathname.slice(locale.length + 1);
  if (!rest || rest === "/") return "/";
  return rest.startsWith("/") ? rest : `/${rest}`;
}

/**
 * Prefixes an internal app path with the given locale while preserving query strings and hashes.
 * Leaves external URLs and `/api/*` endpoints untouched.
 */
export function localizePath(path: string, locale: Locale): string {
  if (
    !path ||
    path.startsWith("http://") ||
    path.startsWith("https://") ||
    path.startsWith("mailto:") ||
    path.startsWith("#")
  ) {
    return path;
  }

  const match = path.match(/^([^?#]*)(.*)$/);
  const rawPathname = match?.[1] ?? path;
  const suffix = match?.[2] ?? "";

  if (rawPathname === "/api" || rawPathname.startsWith("/api/")) {
    return path;
  }

  const normalizedPathname = rawPathname.startsWith("/") ? rawPathname : `/${rawPathname}`;
  const cleanPathname = stripLocaleFromPathname(normalizedPathname);
  const localizedPathname = cleanPathname === "/" ? `/${locale}` : `/${locale}${cleanPathname}`;

  return `${localizedPathname}${suffix}`;
}
