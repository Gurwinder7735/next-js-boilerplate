"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { Alert, Button, Input, PasswordInput, Stack, useToast } from "@workspace/ui-components";
import { APP_CONFIG } from "@/config";
import { useI18n } from "@/i18n";
import { extractFieldValidationErrors, getUserFriendlyErrorMessage } from "@/lib/errors";
import { useLoginWithCredentialsMutation } from "../../api/auth.api";
import { createLoginSchema, type LoginFormValues } from "../../schemas/auth.schemas";
import { sanitizeRedirectPath } from "../../utils/auth-redirect";
import type { LoginFormProps } from "./LoginForm.types";

export function LoginForm({ redirectTo, onSuccess }: LoginFormProps) {
  const router = useRouter();
  const toast = useToast();
  const { locale, t } = useI18n();
  const [serverError, setServerError] = useState<string | null>(null);
  const [loginUser, { isLoading }] = useLoginWithCredentialsMutation();
  const schema = useMemo(() => createLoginSchema(t), [t]);

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginFormValues) {
    setServerError(null);
    try {
      await loginUser(values).unwrap();
      toast.success(t("auth.login.successToast"));
      onSuccess?.();
      router.replace(
        sanitizeRedirectPath(redirectTo, APP_CONFIG.defaultRedirectAfterLogin, locale),
      );
    } catch (err) {
      const fieldErrors = extractFieldValidationErrors(err);
      if (fieldErrors.email) {
        setError("email", { message: fieldErrors.email });
      }
      if (fieldErrors.password) {
        setError("password", { message: fieldErrors.password });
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
          name="email"
          control={control}
          render={({ field }) => (
            <Input
              label={t("auth.login.emailLabel")}
              name={field.name}
              type="email"
              placeholder={t("auth.login.emailPlaceholder")}
              value={field.value}
              onChange={field.onChange}
              error={errors.email?.message}
              required
              disabled={isLoading}
            />
          )}
        />

        <Controller
          name="password"
          control={control}
          render={({ field }) => (
            <PasswordInput
              label={t("auth.login.passwordLabel")}
              name={field.name}
              placeholder={t("auth.login.passwordPlaceholder")}
              value={field.value}
              onChange={field.onChange}
              error={errors.password?.message}
              required
              disabled={isLoading}
            />
          )}
        />

        <Button type="submit" variant="primary" fullWidth loading={isLoading}>
          {t("auth.login.submit")}
        </Button>
      </Stack>
    </form>
  );
}
