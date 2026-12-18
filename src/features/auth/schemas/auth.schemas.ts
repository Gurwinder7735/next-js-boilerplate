import { z } from "zod";
import { createTranslator, defaultDictionary, type TranslateFn } from "@/i18n";
import { emailSchema, pinSchema, strongPasswordSchema } from "@/lib/validations";

const defaultT = createTranslator(defaultDictionary);

export function createVerifyPinSchema(t: TranslateFn = defaultT) {
  return z.object({
    pin: z
      .string()
      .trim()
      .regex(/^\d{4,6}$/, t("validation.pinDigits")),
  });
}

export function createSetupPinSchema(t: TranslateFn = defaultT) {
  const localizedPin = z
    .string()
    .trim()
    .regex(/^\d{4,6}$/, t("validation.pinDigits"));

  return z
    .object({
      pin: localizedPin,
      confirmPin: localizedPin,
    })
    .refine((data) => data.pin === data.confirmPin, {
      message: t("validation.pinsMismatch"),
      path: ["confirmPin"],
    });
}

export function createLoginSchema(t: TranslateFn = defaultT) {
  return z.object({
    email: z.string().trim().email(t("validation.emailInvalid")),
    password: z.string().min(1, t("validation.passwordRequired")),
  });
}

export function createRegisterSchema(t: TranslateFn = defaultT) {
  const localizedPassword = z.string().min(8, t("validation.passwordMin"));

  return z
    .object({
      name: z.string().trim().min(2, t("validation.nameMin")),
      email: z.string().trim().email(t("validation.emailInvalid")),
      password: localizedPassword,
      confirmPassword: localizedPassword,
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: t("validation.passwordsMismatch"),
      path: ["confirmPassword"],
    });
}

export function createForgotPasswordSchema(t: TranslateFn = defaultT) {
  return z.object({
    email: z.string().trim().email(t("validation.emailInvalid")),
  });
}

export function createResetPasswordSchema(t: TranslateFn = defaultT) {
  const localizedPassword = z.string().min(8, t("validation.passwordMin"));

  return z
    .object({
      token: z.string().trim().min(16, t("validation.resetTokenInvalid")),
      newPassword: localizedPassword,
      confirmPassword: localizedPassword,
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
      message: t("validation.passwordsMismatch"),
      path: ["confirmPassword"],
    });
}

export const verifyPinSchema = z.object({
  pin: pinSchema,
});

export const setupPinSchema = z
  .object({
    pin: pinSchema,
    confirmPin: pinSchema,
  })
  .refine((data) => data.pin === data.confirmPin, {
    message: "PINs do not match",
    path: ["confirmPin"],
  });

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters"),
    email: emailSchema,
    password: strongPasswordSchema,
    confirmPassword: strongPasswordSchema,
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z
  .object({
    token: z.string().trim().min(16, "Reset token is invalid"),
    newPassword: strongPasswordSchema,
    confirmPassword: strongPasswordSchema,
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type VerifyPinFormValues = z.infer<typeof verifyPinSchema>;
export type SetupPinFormValues = z.infer<typeof setupPinSchema>;
export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;
