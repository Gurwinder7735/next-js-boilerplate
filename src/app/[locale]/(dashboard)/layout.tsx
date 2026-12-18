import { Suspense, type ReactNode } from "react";
import { Container } from "@workspace/ui-components";
import { PageLoadingState } from "@/components/feedback/PageLoadingState";
import { ROUTES } from "@/config";
import { DEFAULT_LOCALE, hasLocale, localizePath } from "@/i18n";
import { requireServerSession } from "@/lib/auth/server-session";
import { DashboardShell } from "./DashboardShell";

async function AuthenticatedDashboardGuard({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const resolvedLocale = hasLocale(locale) ? locale : DEFAULT_LOCALE;
  const user = await requireServerSession(localizePath(ROUTES.LOGIN, resolvedLocale));
  return <DashboardShell user={user}>{children}</DashboardShell>;
}

export default function DashboardRouteLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  return (
    <Suspense
      fallback={
        <Container maxWidth="xl" padding="lg">
          <PageLoadingState variant="dashboard" />
        </Container>
      }
    >
      <AuthenticatedDashboardGuard params={params}>{children}</AuthenticatedDashboardGuard>
    </Suspense>
  );
}
