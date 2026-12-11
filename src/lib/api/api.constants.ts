import { APP_CONFIG } from "@/config";

export const API_CONFIG = {
  baseUrl: APP_CONFIG.apiBaseUrl,
  defaultTimeoutMs: 10_000,
} as const;

export const API_TAGS = {
  SESSION: "Session",
  SETTINGS: "Settings",
  HEALTH: "Health",
  EXAMPLE: "Example",
} as const;

export const RETRYABLE_HTTP_STATUSES = new Set([408, 429, 500, 502, 503, 504]);
