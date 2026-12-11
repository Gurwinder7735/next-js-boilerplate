import { z } from "zod";

const clientEnvSchema = z.object({
  NEXT_PUBLIC_APP_NAME: z.string().min(1).default("Enterprise App"),
  NEXT_PUBLIC_API_BASE_URL: z.string().min(1).default("/api"),
  NEXT_PUBLIC_THEME_PRESET: z
    .enum(["ocean", "emerald", "sunset", "violet", "slate"])
    .default("ocean"),
});

const serverEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  BACKEND_API_URL: z.string().url().default("http://localhost:4000"),
  API_VERSION: z.string().min(1).default("v1"),
  INTERNAL_API_TIMEOUT_MS: z.coerce.number().int().positive().default(10000),
  INTERNAL_API_KEY: z.string().optional(),
  BACKEND_SUPPORTS_CREDENTIALS_AUTH: z
    .enum(["true", "false"])
    .default("true")
    .transform((v) => v === "true"),
  BACKEND_HAS_ME_ENDPOINT: z
    .enum(["true", "false"])
    .default("true")
    .transform((v) => v === "true"),
});

export type ClientEnv = z.infer<typeof clientEnvSchema>;
export type ServerEnv = z.infer<typeof serverEnvSchema>;

export const clientEnv: ClientEnv = clientEnvSchema.parse({
  NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
  NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
  NEXT_PUBLIC_THEME_PRESET: process.env.NEXT_PUBLIC_THEME_PRESET,
});

let cachedServerEnv: ServerEnv | null = null;

/**
 * Validates and returns server-only environment variables.
 * Throws immediately if called in a browser bundle.
 */
export function getServerEnv(): ServerEnv {
  if (typeof window !== "undefined") {
    throw new Error("getServerEnv() must not be called in client-side code.");
  }
  if (!cachedServerEnv) {
    cachedServerEnv = serverEnvSchema.parse({
      NODE_ENV: process.env.NODE_ENV,
      BACKEND_API_URL: process.env.BACKEND_API_URL,
      API_VERSION: process.env.API_VERSION,
      INTERNAL_API_TIMEOUT_MS: process.env.INTERNAL_API_TIMEOUT_MS,
      INTERNAL_API_KEY: process.env.INTERNAL_API_KEY,
      BACKEND_SUPPORTS_CREDENTIALS_AUTH: process.env.BACKEND_SUPPORTS_CREDENTIALS_AUTH,
      BACKEND_HAS_ME_ENDPOINT: process.env.BACKEND_HAS_ME_ENDPOINT,
    });
  }
  return cachedServerEnv;
}

/**
 * Clears cached server env (for unit tests).
 */
export function resetServerEnvCache(): void {
  cachedServerEnv = null;
}
