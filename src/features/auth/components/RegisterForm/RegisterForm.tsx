"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { Alert, Button, Input, PasswordInput, Stack, useToast } from "@workspace/ui-components";
import { APP_CONFIG } from "@/config";
import { useI18n } from "@/i18n";
import { extractFieldValidationErrors, getUserFriendlyErrorMessage } from "@/lib/errors";
import { useRegisterWithCredentialsMutation } from "../../api/auth.api";
import { createRegisterSchema, type RegisterFormValues } from "../../schemas/auth.schemas";
import type { RegisterFormProps } from "./RegisterForm.types";

export function RegisterForm({ onSuccess }: RegisterFormProps) {
  const router = useRouter();
  const toast = useToast();
  const { t, localizeHref } = useI18n();
  const [serverError, setServerError] = useState<string | null>(null);
  const [registerUser, { isLoading }] = useRegisterWithCredentialsMutation();
  const schema = useMemo(() => createRegisterSchema(t), [t]);

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
  });

  async function onSubmit(values: RegisterFormValues) {
    setServerError(null);
    try {
      await registerUser(values).unwrap();
      toast.success(t("auth.register.successToast"));
      onSuccess?.();
      router.replace(localizeHref(APP_CONFIG.defaultRedirectAfterLogin));
    } catch (err) {
      const fieldErrors = extractFieldValidationErrors(err);
      if (fieldErrors.email) setError("email", { message: fieldErrors.email });
      if (fieldErrors.password) setError("password", { message: fieldErrors.password });
      if (fieldErrors.firstName) setError("name", { message: fieldErrors.firstName });
      setServerError(getUserFriendlyErrorMessage(err));
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Stack gap="md">
        {serverError ? <Alert tone="error" message={serverError} /> : null}

        <Controller
          name="name"
          control={control}
          render={({ field }) => (
            <Input
              label={t("auth.register.fullNameLabel")}
              name={field.name}
              value={field.value}
              onChange={field.onChange}
              error={errors.name?.message}
              required
              disabled={isLoading}
            />
          )}
        />
        <Controller
          name="email"
          control={control}
          render={({ field }) => (
            <Input
              label={t("auth.register.emailLabel")}
              name={field.name}
              type="email"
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
              label={t("auth.register.passwordLabel")}
              name={field.name}
              value={field.value}
              onChange={field.onChange}
              error={errors.password?.message}
              required
              disabled={isLoading}
            />
          )}
        />
        <Controller
          name="confirmPassword"
          control={control}
          render={({ field }) => (
            <PasswordInput
              label={t("auth.register.confirmPasswordLabel")}
              name={field.name}
              value={field.value}
              onChange={field.onChange}
              error={errors.confirmPassword?.message}
              required
              disabled={isLoading}
            />
          )}
        />

        <Button type="submit" variant="primary" fullWidth loading={isLoading}>
          {t("auth.register.submit")}
        </Button>
      </Stack>
    </form>
  );
}
