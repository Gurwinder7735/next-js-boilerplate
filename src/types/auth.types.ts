export type AuthRole = "admin" | "operator" | "viewer" | (string & {});

export type AuthPermission =
  | "settings:read"
  | "settings:write"
  | "cycle:settle"
  | "cycle:reopen"
  | "audit:read"
  | (string & {});

export type AuthMode = "pin" | "credentials";

export interface AuthUser {
  id: string;
  displayName: string;
  email?: string;
  roles: AuthRole[];
  permissions: AuthPermission[];
  authMode: AuthMode;
}

export type AuthStatus = "idle" | "loading" | "authenticated" | "unauthenticated";

export interface AuthSessionState {
  status: AuthStatus;
  user: AuthUser | null;
  sessionExpiredReason: string | null;
}
