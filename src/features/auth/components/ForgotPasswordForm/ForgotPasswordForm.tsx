"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Alert, Button, Input, Stack, useToast } from "@workspace/ui-components";
import { getUserFriendlyErrorMessage } from "@/lib/errors";
import { useForgotPasswordMutation } from "../../api/auth.api";
import { forgotPasswordSchema, type ForgotPasswordFormValues } from "../../schemas/auth.schemas";

export function ForgotPasswordForm() {
  const toast = useToast();
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  async function onSubmit(values: ForgotPasswordFormValues) {
    setServerError(null);
    try {
      await forgotPassword(values).unwrap();
      setSubmitted(true);
      toast.success("Reset instructions requested.");
    } catch (err) {
      setServerError(getUserFriendlyErrorMessage(err));
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Stack gap="md">
        {submitted ? (
          <Alert
            tone="success"
            message="If an account matches that email, recovery instructions have been sent."
          />
        ) : null}
        {serverError ? <Alert tone="error" message={serverError} /> : null}

        <Controller
          name="email"
          control={control}
          render={({ field }) => (
            <Input
              label="Account Email"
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
          Send Reset Link
        </Button>
      </Stack>
    </form>
  );
}
