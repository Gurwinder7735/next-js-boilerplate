import type { Metadata } from "next";
import NextLink from "next/link";
import { Text } from "@workspace/ui-components";
import { AuthLayout } from "@/components/layouts/AuthLayout";
import { ROUTES } from "@/config";
import { RegisterForm } from "@/features/auth";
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
    title: t("metadata.registerTitle"),
  };
}

export default async function RegisterPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const { locale, t } = await getServerI18n(rawLocale);

  return (
    <AuthLayout
      title={t("auth.register.title")}
      subtitle={t("auth.register.subtitle")}
      footer={
        <NextLink href={localizePath(ROUTES.LOGIN, locale)}>
          <Text variant="body-sm" tone="primary">
            {t("auth.register.backToSignIn")}
          </Text>
        </NextLink>
      }
    >
      <RegisterForm />
    </AuthLayout>
  );
}
