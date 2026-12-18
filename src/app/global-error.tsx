"use client";

import { ErrorState, ThemeProvider } from "@workspace/ui-components";
import { APP_CONFIG } from "@/config";
import {
  DEFAULT_LOCALE,
  defaultDictionary,
  getLocaleDirection,
  getLocaleFromPathname,
  createTranslator,
} from "@/i18n";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const detectedLocale =
    typeof window !== "undefined"
      ? (getLocaleFromPathname(window.location.pathname) ?? DEFAULT_LOCALE)
      : DEFAULT_LOCALE;
  const dir = getLocaleDirection(detectedLocale);
  const t = createTranslator(defaultDictionary);

  return (
    <html lang={detectedLocale} dir={dir}>
      <body>
        <ThemeProvider themeName={APP_CONFIG.themePreset} enableCssBaseline>
          <ErrorState
            variant="server"
            title={t("errors.criticalTitle")}
            message={t("errors.criticalMessage")}
            onRetry={reset}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
