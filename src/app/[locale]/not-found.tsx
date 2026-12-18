"use client";

import { useRouter } from "next/navigation";
import { Container, EmptyState } from "@workspace/ui-components";
import { ROUTES } from "@/config";
import { useI18n } from "@/i18n";

export default function NotFoundPage() {
  const router = useRouter();
  const { t, localizeHref } = useI18n();

  return (
    <Container maxWidth="sm" padding="lg">
      <EmptyState
        icon="search"
        title={t("errors.notFoundTitle")}
        description={t("errors.notFoundDescription")}
        actionLabel={t("common.goHome")}
        onAction={() => router.push(localizeHref(ROUTES.HOME))}
        secondaryActionLabel={t("common.signIn")}
        onSecondaryAction={() => router.push(localizeHref(ROUTES.LOGIN))}
      />
    </Container>
  );
}
