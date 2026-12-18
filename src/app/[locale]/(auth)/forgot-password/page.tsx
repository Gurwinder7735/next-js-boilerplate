import type { Metadata } from "next";
import NextLink from "next/link";
import { Text } from "@workspace/ui-components";
import { AuthLayout } from "@/components/layouts/AuthLayout";
import { ROUTES } from "@/config";
import { ForgotPasswordForm } from "@/features/auth";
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
    title: t("metadata.forgotPasswordTitle"),
  };
}

export default async function ForgotPasswordPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const { locale, t } = await getServerI18n(rawLocale);

  return (
    <AuthLayout
      title={t("auth.forgotPassword.title")}
      subtitle={t("auth.forgotPassword.subtitle")}
      footer={
        <NextLink href={localizePath(ROUTES.LOGIN, locale)}>
          <Text variant="body-sm" tone="primary">
            {t("auth.forgotPassword.backToSignIn")}
          </Text>
        </NextLink>
      }
    >
      <ForgotPasswordForm />
    </AuthLayout>
  );
}
