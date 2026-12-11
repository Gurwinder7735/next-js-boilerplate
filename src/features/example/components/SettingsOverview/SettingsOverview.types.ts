import type { AuthUser } from "@/types";
import type { SettingsRecord } from "../../types/settings.types";

export interface SettingsOverviewProps {
  initialSettings?: SettingsRecord | null;
  user: AuthUser;
}
