"use client";

import type { ReactNode } from "react";
import { Breadcrumbs, Heading, Stack, Text, type BreadcrumbItem } from "@workspace/ui-components";

export interface PageHeaderProps {
  title: string;
  description?: string;
  breadcrumbs?: BreadcrumbItem[];
  actions?: ReactNode;
}

/**
 * Consistent SaaS page header band with optional breadcrumbs, concise H1 + subtitle, and primary action slot.
 */
export function PageHeader({ title, description, breadcrumbs, actions }: PageHeaderProps) {
  return (
    <header className="mb-6 border-b border-slate-200/80 pb-5">
      <Stack gap="sm">
        {breadcrumbs && breadcrumbs.length > 0 ? <Breadcrumbs items={breadcrumbs} /> : null}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0 space-y-1">
            <Heading variant="h1">{title}</Heading>
            {description ? (
              <Text variant="body-sm" tone="muted">
                {description}
              </Text>
            ) : null}
          </div>
          {actions ? (
            <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
          ) : null}
        </div>
      </Stack>
    </header>
  );
}
