import type { AuthSessionState } from "@/types";

export type AuthSliceState = AuthSessionState;

export interface AuthRootSlice {
  auth: AuthSliceState;
}
