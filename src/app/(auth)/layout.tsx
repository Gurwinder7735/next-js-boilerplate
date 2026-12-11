import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { ROUTES } from "@/config";
import { getServerSession } from "@/lib/auth/server-session";

async function GuestOnlyGuard({ children }: { children: ReactNode }) {
  let user = null;
  try {
    user = await getServerSession();
  } catch {
    // Allow auth screens to render even if backend is temporarily unreachable
    user = null;
  }
  if (user) {
    redirect(ROUTES.DASHBOARD);
  }
  return <>{children}</>;
}

export default function AuthRouteGroupLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <GuestOnlyGuard>{children}</GuestOnlyGuard>
    </Suspense>
  );
}
