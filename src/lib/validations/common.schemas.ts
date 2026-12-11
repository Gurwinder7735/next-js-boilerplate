import { z } from "zod";

export const pinSchema = z
  .string()
  .trim()
  .regex(/^\d{4,6}$/, "PIN must be 4-6 digits");

export const emailSchema = z.string().trim().email("Enter a valid email address");

export const strongPasswordSchema = z.string().min(8, "Password must be at least 8 characters");

export const paginationParamsSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().optional(),
  sortBy: z.string().trim().optional(),
  sortOrder: z.enum(["asc", "desc"]).optional(),
});
