import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { ROUTES } from "@/config";
import { DEFAULT_LOCALE, hasLocale, localizePath } from "@/i18n";
import { getServerSession } from "@/lib/auth/server-session";

async function GuestOnlyGuard({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const resolvedLocale = hasLocale(locale) ? locale : DEFAULT_LOCALE;

  let user = null;
  try {
    user = await getServerSession();
  } catch {
    // Allow auth screens to render even if backend is temporarily unreachable
    user = null;
  }
  if (user) {
    redirect(localizePath(ROUTES.DASHBOARD, resolvedLocale));
  }
  return <>{children}</>;
}

export default function AuthRouteGroupLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <GuestOnlyGuard params={params}>{children}</GuestOnlyGuard>
    </Suspense>
  );
}
