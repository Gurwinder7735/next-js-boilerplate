import { Suspense, type ReactNode } from "react";
import { Container } from "@workspace/ui-components";
import { PageLoadingState } from "@/components/feedback/PageLoadingState";
import { ROUTES } from "@/config";
import { requireServerSession } from "@/lib/auth/server-session";
import { DashboardShell } from "./DashboardShell";

async function AuthenticatedDashboardGuard({ children }: { children: ReactNode }) {
  const user = await requireServerSession(ROUTES.LOGIN);
  return <DashboardShell user={user}>{children}</DashboardShell>;
}

export default function DashboardRouteLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <Container maxWidth="xl" padding="lg">
          <PageLoadingState variant="dashboard" />
        </Container>
      }
    >
      <AuthenticatedDashboardGuard>{children}</AuthenticatedDashboardGuard>
    </Suspense>
  );
}
