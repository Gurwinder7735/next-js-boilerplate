import { cookies } from "next/headers";
import { ROUTES } from "@/config";
import { DashboardOverview, type BackendHealthReadiness } from "@/features/example";
import { BACKEND_RESOURCE_ENDPOINTS } from "@/lib/api/endpoints";
import { serverApiClient } from "@/lib/api/server-api-client";
import { requireServerSession } from "@/lib/auth/server-session";

export default async function DashboardPage() {
  const user = await requireServerSession(ROUTES.LOGIN);
  const cookieStore = await cookies();
  const cookieHeader = cookieStore
    .getAll()
    .map((c) => `${c.name}=${c.value}`)
    .join("; ");

  let initialHealth: BackendHealthReadiness | null = null;
  try {
    initialHealth = await serverApiClient.get<BackendHealthReadiness>(
      BACKEND_RESOURCE_ENDPOINTS.HEALTH_READY,
      { cookieHeader },
    );
  } catch {
    // Allow dashboard rendering with warning state if backend health check is unavailable
    initialHealth = null;
  }

  return <DashboardOverview initialHealth={initialHealth} user={user} />;
}
