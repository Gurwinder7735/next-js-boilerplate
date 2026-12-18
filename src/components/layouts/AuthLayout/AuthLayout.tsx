"use client";

import type { ReactNode } from "react";
import { Card, Divider, Heading, Stack, Surface, Text } from "@workspace/ui-components";
import { LocaleSwitcher } from "@/components/shared/LocaleSwitcher";
import { APP_CONFIG } from "@/config";
import { useTranslations } from "@/i18n";

export interface AuthLayoutProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  const t = useTranslations();

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-12">
      <aside className="hidden flex-col justify-between border-r border-slate-200/70 bg-black/[0.02] p-10 lg:col-span-5 lg:flex">
        <Stack gap="sm">
          <Text variant="overline" tone="primary">
            {t("auth.portalLabel")}
          </Text>
          <Heading variant="h2">{APP_CONFIG.name}</Heading>
          <Text variant="body-sm" tone="muted">
            {t("auth.portalDescription")}
          </Text>
        </Stack>

        <Surface variant="outlined" padding="lg" radius="lg">
          <Stack gap="xs">
            <Text variant="body-strong">{t("auth.securityTitle")}</Text>
            <Text variant="body-sm" tone="muted">
              {t("auth.securityDescription")}
            </Text>
          </Stack>
        </Surface>
      </aside>

      <main className="relative flex items-center justify-center px-4 py-10 sm:px-8 lg:col-span-7">
        <div className="absolute end-4 top-4 sm:end-8 sm:top-6">
          <LocaleSwitcher />
        </div>
        <div className="w-full max-w-md pt-8 sm:pt-0">
          <Stack gap="lg">
            <Stack gap="xs">
              <div className="lg:hidden">
                <Text variant="overline" tone="primary">
                  {APP_CONFIG.name}
                </Text>
              </div>
              <Heading variant="h2">{title}</Heading>
              {subtitle ? (
                <Text variant="body-sm" tone="muted">
                  {subtitle}
                </Text>
              ) : null}
            </Stack>

            <Card elevated padding="lg">
              {children}
            </Card>

            {footer ? (
              <>
                <Divider />
                <Stack align="center" gap="xs">
                  {footer}
                </Stack>
              </>
            ) : null}
          </Stack>
        </div>
      </main>
    </div>
  );
}
