"use client";

import { usePathname, useRouter } from "next/navigation";
import { Select } from "@workspace/ui-components";
import {
  LOCALE_METADATA,
  SUPPORTED_LOCALES,
  hasLocale,
  localizePath,
  persistLocalePreference,
  useI18n,
} from "@/i18n";

export interface LocaleSwitcherProps {
  /**
   * Optional label shown above the selector. Pass `null` to omit visible label (compact navbar mode).
   */
  label?: string | null;
  disabled?: boolean;
}

const LOCALE_OPTIONS = SUPPORTED_LOCALES.map((code) => ({
  value: code,
  label: LOCALE_METADATA[code].nativeLabel,
}));

/**
 * Allows switching the active application locale while preserving the current route and query string.
 */
export function LocaleSwitcher({ label, disabled = false }: LocaleSwitcherProps) {
  const router = useRouter();
  const pathname = usePathname() ?? "/";
  const { locale, t } = useI18n();

  const handleLocaleChange = (nextValue: string) => {
    if (!hasLocale(nextValue) || nextValue === locale) {
      return;
    }

    persistLocalePreference(nextValue);
    const search = typeof window !== "undefined" ? window.location.search : "";
    const target = localizePath(`${pathname}${search}`, nextValue);
    router.push(target);
  };

  return (
    <div className="min-w-[130px]" aria-label={t("common.switchLanguage")}>
      <Select
        name="locale"
        label={label === undefined ? undefined : (label ?? undefined)}
        options={LOCALE_OPTIONS}
        value={locale}
        onChange={handleLocaleChange}
        disabled={disabled}
      />
    </div>
  );
}
