import type { Locale } from "../config";
import en from "./en.json";

export type Dictionary = typeof en;

export const defaultDictionary: Dictionary = en;

const loaders: Record<Locale, () => Promise<Dictionary>> = {
  en: () => import("./en.json").then((mod) => mod.default),
  hi: () => import("./hi.json").then((mod) => mod.default),
  es: () => import("./es.json").then((mod) => mod.default),
  ar: () => import("./ar.json").then((mod) => mod.default),
};

/**
 * Loads the translation dictionary for a validated locale.
 */
export async function getDictionary(locale: Locale): Promise<Dictionary> {
  return loaders[locale]();
}
