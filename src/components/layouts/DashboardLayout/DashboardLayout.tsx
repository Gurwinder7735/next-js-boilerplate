"use client";

import { useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Badge,
  Breadcrumbs,
  Drawer,
  IconButton,
  Navbar,
  ProfileMenu,
  Sidebar,
  Stack,
  Text,
  type BreadcrumbItem,
  type SidebarSection,
} from "@workspace/ui-components";
import { MenuIcon, MoonIcon, SunIcon } from "@workspace/ui-components/icons";
import { LocaleSwitcher } from "@/components/shared/LocaleSwitcher";
import { APP_CONFIG, APP_NAVIGATION, ROUTES, isActiveNavRoute, type AppNavSection } from "@/config";
import { useI18n, type TranslateFn } from "@/i18n";
import { hasAllPermissions, hasAnyRole } from "@/lib/auth";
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
  navSections?: readonly AppNavSection[];
  breadcrumbs?: BreadcrumbItem[];
  children: ReactNode;
}

function buildSidebarSections(
  sections: readonly AppNavSection[],
  user: AuthUser,
  pathname: string,
  t: TranslateFn,
  localizeHref: (path: string) => string,
  onNavigate?: () => void,
): SidebarSection[] {
  return sections
    .map((section) => {
      const visibleItems = section.items
        .filter((item) => {
          const roleOk = !item.roles?.length || hasAnyRole(user, item.roles);
          const permOk = !item.permissions?.length || hasAllPermissions(user, item.permissions);
          return roleOk && permOk;
        })
        .map((item) => {
          const visibleChildren = item.children
            ?.filter((child) => {
              const roleOk = !child.roles?.length || hasAnyRole(user, child.roles);
              const permOk =
                !child.permissions?.length || hasAllPermissions(user, child.permissions);
              return roleOk && permOk;
            })
            .map((child) => ({
              label: child.labelKey ? t(child.labelKey) : child.label,
              href: localizeHref(child.href),
              active: isActiveNavRoute(pathname, child.href),
              onClick: onNavigate,
            }));

          const childActive = visibleChildren?.some((c) => c.active) ?? false;

          return {
            label: item.labelKey ? t(item.labelKey) : item.label,
            href: localizeHref(item.href),
            icon: item.icon,
            badge: item.badge,
            badgeTone: item.badgeTone,
            active: isActiveNavRoute(pathname, item.href) || childActive,
            defaultOpen: childActive,
            onClick: onNavigate,
            ...(visibleChildren && visibleChildren.length > 0 ? { children: visibleChildren } : {}),
          };
        });

      return {
        title: section.titleKey ? t(section.titleKey) : section.title,
        items: visibleItems,
      };
    })
    .filter((section) => section.items.length > 0);
}

export function DashboardLayout({
  user,
  onLogout,
  navSections = APP_NAVIGATION,
  breadcrumbs,
  children,
}: DashboardLayoutProps) {
  const pathname = usePathname() ?? "";
  const router = useRouter();
  const dispatch = useAppDispatch();
  const collapsed = useAppSelector(selectSidebarCollapsed);
  const themeMode = useAppSelector(selectThemeMode);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { t, localizeHref } = useI18n();

  const desktopSections = buildSidebarSections(navSections, user, pathname, t, localizeHref);
  const mobileSections = buildSidebarSections(navSections, user, pathname, t, localizeHref, () =>
    setMobileMenuOpen(false),
  );

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar
        brand={
          <Stack direction="row" gap="sm" align="center">
            <div className="md:hidden">
              <IconButton
                label={t("common.openNavMenu")}
                icon={<MenuIcon />}
                variant="ghost"
                size="sm"
                onClick={() => setMobileMenuOpen(true)}
              />
            </div>
            <Text variant="body-strong">{APP_CONFIG.name}</Text>
            <Badge label={user.authMode.toUpperCase()} tone="primary" size="sm" />
          </Stack>
        }
        fullWidth
        actions={
          <Stack direction="row" gap="sm" align="center">
            <LocaleSwitcher />
            <IconButton
              label={
                themeMode === "light" ? t("common.switchToDarkMode") : t("common.switchToLightMode")
              }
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
                  label: t("nav.dashboard"),
                  onClick: () => router.push(localizeHref(ROUTES.DASHBOARD)),
                },
                {
                  label: t("common.signOut"),
                  tone: "danger",
                  dividerBefore: true,
                  onClick: onLogout,
                },
              ]}
            />
          </Stack>
        }
      />

      <div className="flex min-w-0 flex-1 items-stretch">
        <div className="hidden shrink-0 md:flex">
          <Sidebar
            collapsible
            collapsed={collapsed}
            onCollapsedChange={(next) => dispatch(setSidebarCollapsed(next))}
            sections={desktopSections}
          />
        </div>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full min-w-0 max-w-[1400px]">
            {breadcrumbs && breadcrumbs.length > 0 ? (
              <div className="mb-4">
                <Breadcrumbs items={breadcrumbs} />
              </div>
            ) : null}
            {children}
          </div>
        </main>
      </div>

      <Drawer
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        anchor="left"
        width="sm"
        title={APP_CONFIG.name}
      >
        <Sidebar bordered={false} sections={mobileSections} />
      </Drawer>
    </div>
  );
}
