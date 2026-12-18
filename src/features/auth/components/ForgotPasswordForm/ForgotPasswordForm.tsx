"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Alert, Button, Input, Stack, useToast } from "@workspace/ui-components";
import { useTranslations } from "@/i18n";
import { getUserFriendlyErrorMessage } from "@/lib/errors";
import { useForgotPasswordMutation } from "../../api/auth.api";
import {
  createForgotPasswordSchema,
  type ForgotPasswordFormValues,
} from "../../schemas/auth.schemas";

export function ForgotPasswordForm() {
  const toast = useToast();
  const t = useTranslations();
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();
  const schema = useMemo(() => createForgotPasswordSchema(t), [t]);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
  });

  async function onSubmit(values: ForgotPasswordFormValues) {
    setServerError(null);
    try {
      await forgotPassword(values).unwrap();
      setSubmitted(true);
      toast.success(t("auth.forgotPassword.successToast"));
    } catch (err) {
      setServerError(getUserFriendlyErrorMessage(err));
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Stack gap="md">
        {submitted ? (
          <Alert tone="success" message={t("auth.forgotPassword.successAlert")} />
        ) : null}
        {serverError ? <Alert tone="error" message={serverError} /> : null}

        <Controller
          name="email"
          control={control}
          render={({ field }) => (
            <Input
              label={t("auth.forgotPassword.accountEmailLabel")}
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

        <Button type="submit" variant="primary" fullWidth loading={isLoading}>
          {t("auth.forgotPassword.submit")}
        </Button>
      </Stack>
    </form>
  );
}
