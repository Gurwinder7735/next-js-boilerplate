"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ErrorBoundary, ThemeProvider } from "@workspace/ui-components";
import { APP_CONFIG, ROUTES } from "@/config";
import { subscribeAuthEvents } from "@/lib/auth";
import { baseApi } from "@/lib/api/root-api";
import { clearAuthSession, selectThemeMode, useAppDispatch, useAppSelector } from "@/store";
import { StoreProvider } from "./StoreProvider";

function AuthSessionSync({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const router = useRouter();

  useEffect(() => {
    return subscribeAuthEvents((event) => {
      if (event.type === "LOGOUT") {
        dispatch(clearAuthSession({ reason: "Signed out in another tab." }));
        dispatch(baseApi.util.resetApiState());
        router.replace(ROUTES.LOGIN);
      } else if (event.type === "LOGIN" || event.type === "REFRESHED") {
        dispatch(baseApi.util.invalidateTags(["Session"]));
      }
    });
  }, [dispatch, router]);

  return <>{children}</>;
}

function ThemedShell({ children }: { children: ReactNode }) {
  const mode = useAppSelector(selectThemeMode);

  return (
    <ThemeProvider themeName={APP_CONFIG.themePreset} mode={mode} enableCssBaseline>
      <ErrorBoundary
        title="Application Error"
        message="An unexpected rendering error occurred. You can reload this view safely."
      >
        <AuthSessionSync>{children}</AuthSessionSync>
      </ErrorBoundary>
    </ThemeProvider>
  );
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <StoreProvider>
      <ThemedShell>{children}</ThemedShell>
    </StoreProvider>
  );
}
