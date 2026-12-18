import { LOCALE_METADATA, type Locale } from "./config";
import type { Dictionary } from "./dictionaries";

type NestedKeyOf<T> = {
  [K in keyof T & string]: T[K] extends Record<string, unknown> ? `${K}.${NestedKeyOf<T[K]>}` : K;
}[keyof T & string];

export type TranslationKey = NestedKeyOf<Dictionary>;
export type TranslationValues = Record<string, string | number>;
export type TranslateFn = (key: TranslationKey, values?: TranslationValues) => string;

function resolveKey(dictionary: Dictionary, key: string): string {
  const parts = key.split(".");
  let current: unknown = dictionary;

  for (const part of parts) {
    if (typeof current !== "object" || current === null || !(part in current)) {
      return key;
    }
    current = (current as Record<string, unknown>)[part];
  }

  return typeof current === "string" ? current : key;
}

/**
 * Replaces `{placeholder}` tokens inside a translated template string.
 */
export function interpolateMessage(template: string, values?: TranslationValues): string {
  if (!values) return template;

  return template.replace(/\{(\w+)\}/g, (match, token: string) => {
    if (token in values) {
      return String(values[token]);
    }
    return match;
  });
}

/**
 * Creates a type-safe translator function bound to a dictionary.
 */
export function createTranslator(dictionary: Dictionary): TranslateFn {
  return (key, values) => interpolateMessage(resolveKey(dictionary, key), values);
}

export interface I18nFormatters {
  date: (value: Date | number | string, options?: Intl.DateTimeFormatOptions) => string;
  number: (value: number, options?: Intl.NumberFormatOptions) => string;
  currency: (value: number, currency: string, options?: Intl.NumberFormatOptions) => string;
  relativeTime: (value: number, unit: Intl.RelativeTimeFormatUnit) => string;
}

/**
 * Creates locale-aware Intl formatting helpers for dates, numbers, currencies, and relative time.
 */
export function createFormatters(locale: Locale): I18nFormatters {
  const tag = LOCALE_METADATA[locale].bcp47;

  return {
    date(value, options) {
      const date = value instanceof Date ? value : new Date(value);
      return new Intl.DateTimeFormat(tag, options).format(date);
    },
    number(value, options) {
      return new Intl.NumberFormat(tag, options).format(value);
    },
    currency(value, currency, options) {
      return new Intl.NumberFormat(tag, {
        style: "currency",
        currency,
        ...options,
      }).format(value);
    },
    relativeTime(value, unit) {
      return new Intl.RelativeTimeFormat(tag, { numeric: "auto" }).format(value, unit);
    },
  };
}
