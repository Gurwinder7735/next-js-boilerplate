export const SUPPORTED_LOCALES = ["en", "hi", "es", "ar"] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

export const LOCALE_COOKIE_NAME = "NEXT_LOCALE";

export type TextDirection = "ltr" | "rtl";

export interface LocaleConfig {
  code: Locale;
  label: string;
  nativeLabel: string;
  dir: TextDirection;
  bcp47: string;
}

export const LOCALE_METADATA: Record<Locale, LocaleConfig> = {
  en: {
    code: "en",
    label: "English",
    nativeLabel: "English",
    dir: "ltr",
    bcp47: "en-US",
  },
  hi: {
    code: "hi",
    label: "Hindi",
    nativeLabel: "हिन्दी",
    dir: "ltr",
    bcp47: "hi-IN",
  },
  es: {
    code: "es",
    label: "Spanish",
    nativeLabel: "Español",
    dir: "ltr",
    bcp47: "es-ES",
  },
  ar: {
    code: "ar",
    label: "Arabic",
    nativeLabel: "العربية",
    dir: "rtl",
    bcp47: "ar-SA",
  },
} as const;

export function hasLocale(value: string | null | undefined): value is Locale {
  if (!value) return false;
  return (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

export function getLocaleDirection(locale: Locale): TextDirection {
  return LOCALE_METADATA[locale].dir;
}
