"use client";

import { Container } from "@workspace/ui-components";
import { GlobalErrorFallback } from "@/components/feedback/GlobalErrorFallback";
import { useTranslations } from "@/i18n";

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations();

  return (
    <Container maxWidth="md" padding="lg">
      <GlobalErrorFallback error={error} title={t("errors.somethingWentWrong")} onRetry={reset} />
    </Container>
  );
}
