import type { AuthUser } from "@/types";

export interface CheckPinResponse {
  hasPin: boolean;
}

export interface AuthActionResponse {
  success: boolean;
  message?: string;
  data?: {
    user?: AuthUser;
    loggedOut?: boolean;
    requested?: boolean;
    reset?: boolean;
  } | null;
}

export interface MeResponse {
  success: true;
  data: AuthUser;
}
