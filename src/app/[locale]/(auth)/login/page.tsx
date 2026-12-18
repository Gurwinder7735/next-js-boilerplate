import type { Metadata } from "next";
import NextLink from "next/link";
import { Suspense } from "react";
import { Stack, Text } from "@workspace/ui-components";
import { AuthLayout } from "@/components/layouts/AuthLayout";
import { ROUTES } from "@/config";
import { LoginForm } from "@/features/auth";
import { localizePath } from "@/i18n";
import { getServerI18n } from "@/i18n/server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const { t } = await getServerI18n(locale);
  return {
    title: t("metadata.loginTitle"),
  };
}

async function LoginFormWithSearchParams({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  return <LoginForm redirectTo={next} />;
}

export default async function LoginPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string }>;
}) {
  const { locale: rawLocale } = await params;
  const { locale, t } = await getServerI18n(rawLocale);

  return (
    <AuthLayout
      title={t("auth.login.title")}
      subtitle={t("auth.login.subtitle")}
      footer={
        <Stack direction="row" gap="md">
          <NextLink href={localizePath(ROUTES.REGISTER, locale)}>
            <Text variant="body-sm" tone="primary">
              {t("auth.login.createAccountLink")}
            </Text>
          </NextLink>
          <NextLink href={localizePath(ROUTES.FORGOT_PASSWORD, locale)}>
            <Text variant="body-sm" tone="primary">
              {t("auth.login.forgotPasswordLink")}
            </Text>
          </NextLink>
        </Stack>
      }
    >
      <Suspense fallback={<LoginForm />}>
        <LoginFormWithSearchParams searchParams={searchParams} />
      </Suspense>
    </AuthLayout>
  );
}
