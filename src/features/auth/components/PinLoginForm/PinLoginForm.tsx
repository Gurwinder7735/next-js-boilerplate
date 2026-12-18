"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo, useState } from "react";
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
import { useI18n } from "@/i18n";
import { extractFieldValidationErrors, getUserFriendlyErrorMessage } from "@/lib/errors";
import { useCheckPinQuery, useSetupPinMutation, useVerifyPinMutation } from "../../api/auth.api";
import {
  createSetupPinSchema,
  createVerifyPinSchema,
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
  const { locale, t } = useI18n();
  const [serverError, setServerError] = useState<string | null>(null);
  const [verifyPin, { isLoading }] = useVerifyPinMutation();
  const schema = useMemo(() => createVerifyPinSchema(t), [t]);

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<VerifyPinFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { pin: "" },
  });

  async function onSubmit(values: VerifyPinFormValues) {
    setServerError(null);
    try {
      await verifyPin(values).unwrap();
      onSuccessMessage(t("auth.login.successToast"));
      router.replace(
        sanitizeRedirectPath(redirectTo, APP_CONFIG.defaultRedirectAfterLogin, locale),
      );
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
          <Alert tone="error" title={t("auth.login.failedTitle")} message={serverError} />
        ) : null}

        <Controller
          name="pin"
          control={control}
          render={({ field }) => (
            <PasswordInput
              label={t("auth.pin.accessPinLabel")}
              name={field.name}
              placeholder={t("auth.pin.accessPinPlaceholder")}
              value={field.value}
              onChange={field.onChange}
              error={errors.pin?.message}
              helperText={t("auth.pin.accessPinHelper")}
              required
              disabled={isLoading}
            />
          )}
        />

        <Button type="submit" variant="primary" fullWidth loading={isLoading}>
          {t("auth.pin.unlockWorkspace")}
        </Button>
      </Stack>
    </form>
  );
}

function SetupPinView({ onConfigured }: { onConfigured: () => void }) {
  const { t } = useI18n();
  const [serverError, setServerError] = useState<string | null>(null);
  const [setupPin, { isLoading }] = useSetupPinMutation();
  const schema = useMemo(() => createSetupPinSchema(t), [t]);

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<SetupPinFormValues>({
    resolver: zodResolver(schema),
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
          title={t("auth.pin.setupAlertTitle")}
          message={t("auth.pin.setupAlertMessage")}
        />
        {serverError ? <Alert tone="error" message={serverError} /> : null}

        <Controller
          name="pin"
          control={control}
          render={({ field }) => (
            <PasswordInput
              label={t("auth.pin.newPinLabel")}
              name={field.name}
              placeholder={t("auth.pin.newPinPlaceholder")}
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
              label={t("auth.pin.confirmPinLabel")}
              name={field.name}
              placeholder={t("auth.pin.confirmPinPlaceholder")}
              value={field.value}
              onChange={field.onChange}
              error={errors.confirmPin?.message}
              required
              disabled={isLoading}
            />
          )}
        />

        <Button type="submit" variant="primary" fullWidth loading={isLoading}>
          {t("auth.pin.configurePin")}
        </Button>
      </Stack>
    </form>
  );
}

export function PinLoginForm({ redirectTo }: PinLoginFormProps) {
  const toast = useToast();
  const { t } = useI18n();
  const { data, isLoading, isError, error, refetch } = useCheckPinQuery();

  if (isLoading) {
    return (
      <Stack align="center" gap="sm">
        <Spinner label={t("auth.pin.checkingBackend")} />
      </Stack>
    );
  }

  if (isError) {
    return (
      <Stack gap="md">
        <Alert
          tone="warning"
          title={t("auth.pin.backendUnavailableTitle")}
          message={getUserFriendlyErrorMessage(error, t("auth.pin.backendUnavailableFallback"))}
        />
        <Button variant="outlined" size="sm" onClick={() => void refetch()}>
          {t("auth.pin.retryBackendCheck")}
        </Button>
        <VerifyPinView redirectTo={redirectTo} onSuccessMessage={(msg) => toast.success(msg)} />
      </Stack>
    );
  }

  if (data && !data.hasPin) {
    return (
      <SetupPinView
        onConfigured={() => {
          toast.success(t("auth.pin.pinConfiguredToast"));
          void refetch();
        }}
      />
    );
  }

  return (
    <Stack gap="md">
      <VerifyPinView redirectTo={redirectTo} onSuccessMessage={(msg) => toast.success(msg)} />
      <Text variant="caption" tone="muted" align="center">
        {t("auth.pin.cookiesNotice")}
      </Text>
    </Stack>
  );
}
