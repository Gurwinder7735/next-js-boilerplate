import { z } from "zod";

export const weightUnitSchema = z.object({
  unit: z.enum(["L", "kg"]),
});

export const cycleTypeSchema = z.object({
  type: z.enum(["MONTHLY", "TEN_DAY"]),
});

export const fallbackRateSchema = z.object({
  rate: z.number().min(0, "Rate must be >= 0").max(1000, "Rate must be <= 1000"),
});

export const autoLockSchema = z.object({
  minutes: z
    .number()
    .int("Must be a whole number")
    .min(1, "Min 1 minute")
    .max(60, "Max 60 minutes"),
});

export const shopIdentitySchema = z.object({
  name: z.string().max(100).optional(),
  address: z.string().max(200).optional(),
  phone: z.string().max(30).optional(),
  gstin: z
    .string()
    .max(20)
    .regex(/^\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z\d]{1}[Z]{1}[A-Z\d]{1}$/, "Invalid GSTIN format")
    .optional()
    .or(z.literal("")),
  fssai: z.string().max(30).optional(),
});

export type WeightUnitFormValues = z.infer<typeof weightUnitSchema>;
export type CycleTypeFormValues = z.infer<typeof cycleTypeSchema>;
export type FallbackRateFormValues = z.infer<typeof fallbackRateSchema>;
export type AutoLockFormValues = z.infer<typeof autoLockSchema>;
export type ShopIdentityFormValues = z.infer<typeof shopIdentitySchema>;
