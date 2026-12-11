"use client";

import type { ReactNode } from "react";
import { Card, Container, Heading, Stack, Text } from "@workspace/ui-components";
import { APP_CONFIG } from "@/config";

export interface AuthLayoutProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  return (
    <Container maxWidth="sm" padding="lg">
      <Stack gap="lg">
        <Stack gap="xs" align="center">
          <Text variant="overline" tone="primary">
            {APP_CONFIG.name}
          </Text>
          <Heading variant="h2" align="center">
            {title}
          </Heading>
          {subtitle ? (
            <Text variant="body-sm" tone="muted" align="center">
              {subtitle}
            </Text>
          ) : null}
        </Stack>
        <Card elevated padding="lg">
          {children}
        </Card>
        {footer ? (
          <Stack align="center" gap="xs">
            {footer}
          </Stack>
        ) : null}
      </Stack>
    </Container>
  );
}
