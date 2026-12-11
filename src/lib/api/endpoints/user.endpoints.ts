export const USER_ENDPOINTS = {
  ME: "/auth/me",
  USERS: "/proxy/users",
  PROFILE: "/proxy/users/profile",
  ROLES: "/proxy/roles",
  PERMISSIONS: "/proxy/permissions",
} as const;

export const BACKEND_USER_ENDPOINTS = {
  USERS: "/users",
  PROFILE: "/users/profile",
  ROLES: "/roles",
  PERMISSIONS: "/permissions",
} as const;
