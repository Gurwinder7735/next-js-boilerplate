"use client";

import { ErrorState } from "@workspace/ui-components";
import { useTranslations } from "@/i18n";
import { getUserFriendlyErrorMessage, normalizeUnknownError } from "@/lib/errors";

export interface GlobalErrorFallbackProps {
  error?: unknown;
  title?: string;
  onRetry?: () => void;
  retrying?: boolean;
  compact?: boolean;
}

export function GlobalErrorFallback({
  error,
  title,
  onRetry,
  retrying = false,
  compact = false,
}: GlobalErrorFallbackProps) {
  const t = useTranslations();
  const normalized = error ? normalizeUnknownError(error) : null;
  const variant =
    normalized?.status === 404
      ? "not-found"
      : normalized?.status === 403
        ? "forbidden"
        : normalized?.code === "NETWORK_ERROR" || normalized?.code === "TIMEOUT_ERROR"
          ? "network"
          : normalized && normalized.status >= 500
            ? "server"
            : "generic";

  return (
    <ErrorState
      variant={variant}
      title={title}
      message={error ? getUserFriendlyErrorMessage(error) : undefined}
      errorCode={normalized?.code}
      technicalDetails={
        normalized?.correlationId
          ? t("common.correlationId", { id: normalized.correlationId })
          : undefined
      }
      onRetry={onRetry}
      retrying={retrying}
      compact={compact}
    />
  );
}
