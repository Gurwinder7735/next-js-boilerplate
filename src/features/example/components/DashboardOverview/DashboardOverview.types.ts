import type { AuthUser } from "@/types";
import type { BackendHealthReadiness } from "../../api/health.api";

export interface DashboardOverviewProps {
  initialHealth: BackendHealthReadiness | null;
  user: AuthUser;
}
