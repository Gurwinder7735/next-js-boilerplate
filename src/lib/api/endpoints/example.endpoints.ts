/**
 * Client-side BFF proxy endpoints (/api/proxy/*) aligned with nest-js-boilerplate.
 */
export const EXAMPLE_BFF_ENDPOINTS = {
  HEALTH: "/proxy/health",
  HEALTH_LIVE: "/proxy/health/liveness",
  HEALTH_READY: "/proxy/health/readiness",
  USERS: "/proxy/users",
  ROLES: "/proxy/roles",
  PERMISSIONS: "/proxy/permissions",
  FILES_UPLOAD: "/proxy/files/upload",
  JOBS_EXAMPLE: "/proxy/jobs/example",
  SETTINGS: "/proxy/settings",
  SETTINGS_WEIGHT_UNIT: "/proxy/settings/weight-unit",
  SETTINGS_CYCLE_TYPE: "/proxy/settings/cycle-type",
  SETTINGS_FALLBACK_RATE: "/proxy/settings/fallback-rate",
  SETTINGS_AUTO_LOCK: "/proxy/settings/auto-lock",
  SETTINGS_BACKUP_PATH: "/proxy/settings/backup-path",
  SETTINGS_SHOP_IDENTITY: "/proxy/settings/shop-identity",
} as const;

/**
 * Upstream NestJS backend endpoints (relative to /api/{API_VERSION}).
 * Used on the server by serverApiClient.
 */
export const BACKEND_RESOURCE_ENDPOINTS = {
  HEALTH: "/health",
  HEALTH_LIVE: "/health/liveness",
  HEALTH_READY: "/health/readiness",
  USERS: "/users",
  ROLES: "/roles",
  PERMISSIONS: "/permissions",
  FILES_UPLOAD: "/files/upload",
  JOBS_EXAMPLE: "/jobs/example",
  SETTINGS: "/settings",
  SETTINGS_WEIGHT_UNIT: "/settings/weight-unit",
  SETTINGS_CYCLE_TYPE: "/settings/cycle-type",
  SETTINGS_FALLBACK_RATE: "/settings/fallback-rate",
  SETTINGS_AUTO_LOCK: "/settings/auto-lock",
  SETTINGS_BACKUP_PATH: "/settings/backup-path",
  SETTINGS_SHOP_IDENTITY: "/settings/shop-identity",
} as const;
