"use client";

import { useRouter } from "next/navigation";
import { Container, EmptyState } from "@workspace/ui-components";
import { ROUTES } from "@/config";

export default function NotFoundPage() {
  const router = useRouter();

  return (
    <Container maxWidth="sm" padding="lg">
      <EmptyState
        icon="search"
        title="Page not found"
        description="The page you requested does not exist or may have been moved."
        actionLabel="Go Home"
        onAction={() => router.push(ROUTES.HOME)}
        secondaryActionLabel="Sign In"
        onSecondaryAction={() => router.push(ROUTES.LOGIN)}
      />
    </Container>
  );
}
