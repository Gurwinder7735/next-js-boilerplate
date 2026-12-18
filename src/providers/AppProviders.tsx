"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ErrorBoundary, ThemeProvider } from "@workspace/ui-components";
import { APP_CONFIG, ROUTES } from "@/config";
import {
  DEFAULT_LOCALE,
  I18nProvider,
  defaultDictionary,
  useI18n,
  type Dictionary,
  type Locale,
} from "@/i18n";
import { subscribeAuthEvents } from "@/lib/auth";
import { baseApi } from "@/lib/api/root-api";
import { clearAuthSession, selectThemeMode, useAppDispatch, useAppSelector } from "@/store";
import { StoreProvider } from "./StoreProvider";

function AuthSessionSync({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { t, localizeHref } = useI18n();

  useEffect(() => {
    return subscribeAuthEvents((event) => {
      if (event.type === "LOGOUT") {
        dispatch(clearAuthSession({ reason: t("auth.signedOutInOtherTab") }));
        dispatch(baseApi.util.resetApiState());
        router.replace(localizeHref(ROUTES.LOGIN));
      } else if (event.type === "LOGIN" || event.type === "REFRESHED") {
        dispatch(baseApi.util.invalidateTags(["Session"]));
      }
    });
  }, [dispatch, localizeHref, router, t]);

  return <>{children}</>;
}

function ThemedShell({ children }: { children: ReactNode }) {
  const mode = useAppSelector(selectThemeMode);
  const { t } = useI18n();

  return (
    <ThemeProvider themeName={APP_CONFIG.themePreset} mode={mode} enableCssBaseline>
      <ErrorBoundary title={t("errors.appErrorTitle")} message={t("errors.appErrorMessage")}>
        <AuthSessionSync>{children}</AuthSessionSync>
      </ErrorBoundary>
    </ThemeProvider>
  );
}

export interface AppProvidersProps {
  locale?: Locale;
  dictionary?: Dictionary;
  children: ReactNode;
}

export function AppProviders({
  locale = DEFAULT_LOCALE,
  dictionary = defaultDictionary,
  children,
}: AppProvidersProps) {
  return (
    <I18nProvider locale={locale} dictionary={dictionary}>
      <StoreProvider>
        <ThemedShell>{children}</ThemedShell>
      </StoreProvider>
    </I18nProvider>
  );
}
