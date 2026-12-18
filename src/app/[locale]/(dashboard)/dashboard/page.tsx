import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Suspense } from "react";
import { Container } from "@workspace/ui-components";
import { PageLoadingState } from "@/components/feedback/PageLoadingState";
import { ROUTES } from "@/config";
import { DashboardOverview, type BackendHealthReadiness } from "@/features/example";
import { DEFAULT_LOCALE, hasLocale, localizePath } from "@/i18n";
import { getServerI18n } from "@/i18n/server";
import { BACKEND_RESOURCE_ENDPOINTS } from "@/lib/api/endpoints";
import { serverApiClient } from "@/lib/api/server-api-client";
import { requireServerSession } from "@/lib/auth/server-session";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const { t } = await getServerI18n(locale);
  return {
    title: t("metadata.dashboardTitle"),
  };
}

async function DashboardContent({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const resolvedLocale = hasLocale(locale) ? locale : DEFAULT_LOCALE;
  const user = await requireServerSession(localizePath(ROUTES.LOGIN, resolvedLocale));
  const cookieStore = await cookies();
  const cookieHeader = cookieStore
    .getAll()
    .map((c) => `${c.name}=${c.value}`)
    .join("; ");

  let initialHealth: BackendHealthReadiness | null = null;
  try {
    initialHealth = await serverApiClient.get<BackendHealthReadiness>(
      BACKEND_RESOURCE_ENDPOINTS.HEALTH_READY,
      { cookieHeader },
    );
  } catch {
    // Allow dashboard rendering with warning state if backend health check is unavailable
    initialHealth = null;
  }

  return <DashboardOverview initialHealth={initialHealth} user={user} />;
}

export default function DashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  return (
    <Suspense
      fallback={
        <Container maxWidth="xl" padding="lg">
          <PageLoadingState variant="dashboard" />
        </Container>
      }
    >
      <DashboardContent params={params} />
    </Suspense>
  );
}
