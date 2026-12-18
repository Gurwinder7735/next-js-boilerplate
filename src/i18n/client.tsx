"use client";

import { createContext, useCallback, useContext, useMemo, type ReactNode } from "react";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE_NAME,
  getLocaleDirection,
  type Locale,
  type TextDirection,
} from "./config";
import { defaultDictionary, type Dictionary } from "./dictionaries";
import { localizePath } from "./routing";
import {
  createFormatters,
  createTranslator,
  type I18nFormatters,
  type TranslateFn,
} from "./translate";

export interface I18nContextValue {
  locale: Locale;
  dir: TextDirection;
  dictionary: Dictionary;
  t: TranslateFn;
  format: I18nFormatters;
  localizeHref: (path: string) => string;
}

const defaultTranslator = createTranslator(defaultDictionary);
const defaultFormatters = createFormatters(DEFAULT_LOCALE);

const DEFAULT_I18N_CONTEXT: I18nContextValue = {
  locale: DEFAULT_LOCALE,
  dir: getLocaleDirection(DEFAULT_LOCALE),
  dictionary: defaultDictionary,
  t: defaultTranslator,
  format: defaultFormatters,
  localizeHref: (path: string) => localizePath(path, DEFAULT_LOCALE),
};

const I18nContext = createContext<I18nContextValue>(DEFAULT_I18N_CONTEXT);

export interface I18nProviderProps {
  locale: Locale;
  dictionary: Dictionary;
  children: ReactNode;
}

export function I18nProvider({ locale, dictionary, children }: I18nProviderProps) {
  const dir = getLocaleDirection(locale);

  const localizeHref = useCallback((path: string) => localizePath(path, locale), [locale]);

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      dir,
      dictionary,
      t: createTranslator(dictionary),
      format: createFormatters(locale),
      localizeHref,
    }),
    [locale, dir, dictionary, localizeHref],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}

export function useLocale(): Locale {
  return useContext(I18nContext).locale;
}

export function useTranslations(): TranslateFn {
  return useContext(I18nContext).t;
}

/**
 * Persists the selected locale in a browser cookie so future visits default to it.
 */
export function persistLocalePreference(locale: Locale): void {
  if (typeof document === "undefined") return;
  const maxAgeSeconds = 60 * 60 * 24 * 365;
  const secureAttr =
    typeof window !== "undefined" && window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${LOCALE_COOKIE_NAME}=${locale}; Path=/; Max-Age=${maxAgeSeconds}; SameSite=Lax${secureAttr}`;
}
