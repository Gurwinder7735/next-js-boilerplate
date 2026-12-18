import "server-only";

import { notFound } from "next/navigation";
import { locale as getRootLocaleParam } from "next/root-params";
import { getLocaleDirection, hasLocale, type Locale, type TextDirection } from "./config";
import { getDictionary, type Dictionary } from "./dictionaries";
import {
  createFormatters,
  createTranslator,
  type I18nFormatters,
  type TranslateFn,
} from "./translate";

export interface ServerI18nContext {
  locale: Locale;
  dir: TextDirection;
  dict: Dictionary;
  t: TranslateFn;
  format: I18nFormatters;
}

/**
 * Resolves and validates the active root locale parameter on the server.
 */
export async function getServerLocale(): Promise<Locale> {
  const rawLocale = await getRootLocaleParam();
  if (!hasLocale(rawLocale)) {
    notFound();
  }
  return rawLocale;
}

/**
 * Loads the server-side dictionary, translator, and Intl formatters for the current or explicit locale.
 */
export async function getServerI18n(explicitLocale?: string): Promise<ServerI18nContext> {
  const resolvedLocale = explicitLocale ?? (await getRootLocaleParam());
  if (!hasLocale(resolvedLocale)) {
    notFound();
  }

  const dict = await getDictionary(resolvedLocale);
  return {
    locale: resolvedLocale,
    dir: getLocaleDirection(resolvedLocale),
    dict,
    t: createTranslator(dict),
    format: createFormatters(resolvedLocale),
  };
}
