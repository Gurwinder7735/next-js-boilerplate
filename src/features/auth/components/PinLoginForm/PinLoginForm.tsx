"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import {
  Alert,
  Button,
  PasswordInput,
  Spinner,
  Stack,
  Text,
  useToast,
} from "@workspace/ui-components";
import { APP_CONFIG } from "@/config";
import { extractFieldValidationErrors, getUserFriendlyErrorMessage } from "@/lib/errors";
import { useCheckPinQuery, useSetupPinMutation, useVerifyPinMutation } from "../../api/auth.api";
import {
  setupPinSchema,
  verifyPinSchema,
  type SetupPinFormValues,
  type VerifyPinFormValues,
} from "../../schemas/auth.schemas";
import { sanitizeRedirectPath } from "../../utils/auth-redirect";
import type { PinLoginFormProps } from "./PinLoginForm.types";

function VerifyPinView({
  redirectTo,
  onSuccessMessage,
}: {
  redirectTo?: string;
  onSuccessMessage: (msg: string) => void;
}) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [verifyPin, { isLoading }] = useVerifyPinMutation();

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<VerifyPinFormValues>({
    resolver: zodResolver(verifyPinSchema),
    defaultValues: { pin: "" },
  });

  async function onSubmit(values: VerifyPinFormValues) {
    setServerError(null);
    try {
      await verifyPin(values).unwrap();
      onSuccessMessage("Signed in successfully.");
      router.replace(sanitizeRedirectPath(redirectTo, APP_CONFIG.defaultRedirectAfterLogin));
    } catch (err) {
      const fieldErrors = extractFieldValidationErrors(err);
      if (fieldErrors.pin) {
        setError("pin", { message: fieldErrors.pin });
      }
      setServerError(getUserFriendlyErrorMessage(err));
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Stack gap="md">
        {serverError ? (
          <Alert tone="error" title="Authentication Failed" message={serverError} />
        ) : null}

        <Controller
          name="pin"
          control={control}
          render={({ field }) => (
            <PasswordInput
              label="Access PIN"
              name={field.name}
              placeholder="Enter 4-6 digit PIN"
              value={field.value}
              onChange={field.onChange}
              error={errors.pin?.message}
              helperText="Authenticated via same-origin Next.js BFF proxy (/api/auth/verify)."
              required
              disabled={isLoading}
            />
          )}
        />

        <Button type="submit" variant="primary" fullWidth loading={isLoading}>
          Unlock Workspace
        </Button>
      </Stack>
    </form>
  );
}

function SetupPinView({ onConfigured }: { onConfigured: () => void }) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [setupPin, { isLoading }] = useSetupPinMutation();

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<SetupPinFormValues>({
    resolver: zodResolver(setupPinSchema),
    defaultValues: { pin: "", confirmPin: "" },
  });

  async function onSubmit(values: SetupPinFormValues) {
    setServerError(null);
    try {
      await setupPin(values).unwrap();
      onConfigured();
    } catch (err) {
      const fieldErrors = extractFieldValidationErrors(err);
      if (fieldErrors.pin) setError("pin", { message: fieldErrors.pin });
      if (fieldErrors.confirmPin) setError("confirmPin", { message: fieldErrors.confirmPin });
      setServerError(getUserFriendlyErrorMessage(err));
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Stack gap="md">
        <Alert
          tone="info"
          title="Initial PIN Setup"
          message="No access PIN is configured on the backend yet. Set a 4-6 digit PIN to continue."
        />
        {serverError ? <Alert tone="error" message={serverError} /> : null}

        <Controller
          name="pin"
          control={control}
          render={({ field }) => (
            <PasswordInput
              label="New PIN"
              name={field.name}
              placeholder="4-6 digits"
              value={field.value}
              onChange={field.onChange}
              error={errors.pin?.message}
              required
              disabled={isLoading}
            />
          )}
        />

        <Controller
          name="confirmPin"
          control={control}
          render={({ field }) => (
            <PasswordInput
              label="Confirm PIN"
              name={field.name}
              placeholder="Re-enter PIN"
              value={field.value}
              onChange={field.onChange}
              error={errors.confirmPin?.message}
              required
              disabled={isLoading}
            />
          )}
        />

        <Button type="submit" variant="primary" fullWidth loading={isLoading}>
          Configure PIN
        </Button>
      </Stack>
    </form>
  );
}

export function PinLoginForm({ redirectTo }: PinLoginFormProps) {
  const toast = useToast();
  const { data, isLoading, isError, error, refetch } = useCheckPinQuery();

  if (isLoading) {
    return (
      <Stack align="center" gap="sm">
        <Spinner label="Checking backend authentication state..." />
      </Stack>
    );
  }

  if (isError) {
    return (
      <Stack gap="md">
        <Alert
          tone="warning"
          title="Backend Check Unavailable"
          message={getUserFriendlyErrorMessage(
            error,
            "Unable to reach /api/auth/check-pin. You can still retry or submit your PIN.",
          )}
        />
        <Button variant="outlined" size="sm" onClick={() => void refetch()}>
          Retry Backend Check
        </Button>
        <VerifyPinView redirectTo={redirectTo} onSuccessMessage={(msg) => toast.success(msg)} />
      </Stack>
    );
  }

  if (data && !data.hasPin) {
    return (
      <SetupPinView
        onConfigured={() => {
          toast.success("PIN configured. Sign in with your new PIN.");
          void refetch();
        }}
      />
    );
  }

  return (
    <Stack gap="md">
      <VerifyPinView redirectTo={redirectTo} onSuccessMessage={(msg) => toast.success(msg)} />
      <Text variant="caption" tone="muted" align="center">
        Cookies are managed exclusively as HttpOnly cookies via the Next.js BFF proxy.
      </Text>
    </Stack>
  );
}
