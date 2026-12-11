"use client";

import { Container } from "@workspace/ui-components";
import { GlobalErrorFallback } from "@/components/feedback/GlobalErrorFallback";

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <Container maxWidth="md" padding="lg">
      <GlobalErrorFallback error={error} title="Something went wrong" onRetry={reset} />
    </Container>
  );
}
