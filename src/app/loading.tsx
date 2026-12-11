"use client";

import { Container } from "@workspace/ui-components";
import { PageLoadingState } from "@/components/feedback/PageLoadingState";

export default function RootLoading() {
  return (
    <Container maxWidth="lg" padding="lg">
      <PageLoadingState variant="dashboard" />
    </Container>
  );
}
