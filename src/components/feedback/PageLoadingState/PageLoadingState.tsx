"use client";

import { Skeleton, Stack } from "@workspace/ui-components";

export interface PageLoadingStateProps {
  variant?: "dashboard" | "form" | "table";
}

export function PageLoadingState({ variant = "dashboard" }: PageLoadingStateProps) {
  if (variant === "form") {
    return (
      <Stack gap="md">
        <Skeleton variant="text" width="35%" height={32} />
        <Skeleton variant="card" count={1} />
      </Stack>
    );
  }

  if (variant === "table") {
    return (
      <Stack gap="md">
        <Skeleton variant="text" width="30%" height={32} />
        <Skeleton variant="table" rows={6} columns={4} />
      </Stack>
    );
  }

  return (
    <Stack gap="lg">
      <Skeleton variant="text" width="28%" height={36} />
      <Skeleton variant="stats" count={3} />
      <Skeleton variant="table" rows={5} columns={4} />
    </Stack>
  );
}
