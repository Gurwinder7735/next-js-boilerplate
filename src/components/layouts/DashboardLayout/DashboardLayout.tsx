"use client";

import type { ReactNode } from "react";
import {
  Badge,
  Container,
  IconButton,
  Navbar,
  ProfileMenu,
  Sidebar,
  Stack,
  Text,
} from "@workspace/ui-components";
import { MoonIcon, SunIcon } from "@workspace/ui-components/icons";
import { APP_CONFIG, ROUTES } from "@/config";
import {
  selectSidebarCollapsed,
  selectThemeMode,
  setSidebarCollapsed,
  toggleThemeMode,
  useAppDispatch,
  useAppSelector,
} from "@/store";
import type { AuthUser } from "@/types";

export interface DashboardLayoutProps {
  user: AuthUser;
  onLogout: () => void;
  children: ReactNode;
}

export function DashboardLayout({ user, onLogout, children }: DashboardLayoutProps) {
  const dispatch = useAppDispatch();
  const collapsed = useAppSelector(selectSidebarCollapsed);
  const themeMode = useAppSelector(selectThemeMode);

  return (
    <>
      <Navbar
        brand={
          <Stack direction="row" gap="sm" align="center">
            <Text variant="body-strong">{APP_CONFIG.name}</Text>
            <Badge label={user.authMode.toUpperCase()} tone="primary" size="sm" />
          </Stack>
        }
        fullWidth
        actions={
          <Stack direction="row" gap="sm" align="center">
            <IconButton
              label={themeMode === "light" ? "Switch to dark mode" : "Switch to light mode"}
              icon={themeMode === "light" ? <MoonIcon /> : <SunIcon />}
              variant="outlined"
              size="sm"
              onClick={() => dispatch(toggleThemeMode())}
            />
            <ProfileMenu
              name={user.displayName}
              email={user.email}
              role={user.roles[0] ?? "operator"}
              status="online"
              items={[
                {
                  label: "Dashboard",
                  onClick: () => {
                    window.location.assign(ROUTES.DASHBOARD);
                  },
                },
                {
                  label: "Sign Out",
                  tone: "danger",
                  dividerBefore: true,
                  onClick: onLogout,
                },
              ]}
            />
          </Stack>
        }
      />

      <Stack direction="row" gap="md" align="stretch">
        <Sidebar
          collapsible
          collapsed={collapsed}
          onCollapsedChange={(next) => dispatch(setSidebarCollapsed(next))}
          sections={[
            {
              title: "Workspace",
              items: [
                {
                  label: "Dashboard",
                  href: ROUTES.DASHBOARD,
                  icon: "dashboard",
                  active: true,
                },
              ],
            },
          ]}
        />
        <Container maxWidth="xl" padding="md">
          {children}
        </Container>
      </Stack>
    </>
  );
}
