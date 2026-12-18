"use client";

import {
  Alert,
  Badge,
  Button,
  Grid,
  Heading,
  KeyValueList,
  Skeleton,
  Stack,
  StatCard,
  Text,
} from "@workspace/ui-components";
import { PermissionGate } from "@/components/shared/PermissionGate";
import { useTranslations } from "@/i18n";
import { useGetBackendHealthQuery } from "../../api/health.api";
import type { DashboardOverviewProps } from "./DashboardOverview.types";

export function DashboardOverview({ initialHealth, user }: DashboardOverviewProps) {
  const t = useTranslations();
  const { data, isLoading, isFetching, isError, refetch } = useGetBackendHealthQuery();
  const health = data ?? initialHealth;
  const mongoStatus =
    health?.info?.mongodb?.status ?? health?.details?.mongodb?.status ?? t("common.unknown");
  const redisInfo = health?.info?.redis ?? health?.details?.redis;
  const redisLabel =
    redisInfo?.mode === "disabled"
      ? t("common.disabled")
      : (redisInfo?.status ?? t("common.unknown"));

  return (
    <Stack gap="lg">
      <Stack direction="row" justify="between" align="center" wrap>
        <Stack gap="xs">
          <Heading variant="h1">{t("dashboard.overviewTitle")}</Heading>
          <Text variant="body-sm" tone="muted">
            {t("dashboard.signedInAsProxy", { name: user.displayName })}
          </Text>
        </Stack>
        <Stack direction="row" gap="sm" align="center">
          <Badge
            label={
              health?.status === "ok"
                ? t("dashboard.backendConnected")
                : t("dashboard.backendCheckPending")
            }
            tone={health?.status === "ok" ? "success" : "warning"}
            variant="soft"
            size="md"
          />
          <Button variant="secondary" size="sm" loading={isFetching} onClick={() => void refetch()}>
            {t("dashboard.refreshStatus")}
          </Button>
        </Stack>
      </Stack>

      {isError && !health ? (
        <Alert
          tone="warning"
          title={t("dashboard.backendHealthUnavailableTitle")}
          message={t("dashboard.backendHealthUnavailableMessage")}
        />
      ) : null}

      {isLoading && !health ? (
        <Skeleton variant="stats" count={3} />
      ) : (
        <Grid columns={3} gap="md">
          <StatCard
            label={t("dashboard.sessionAuthLabel")}
            value={user.authMode.toUpperCase()}
            helperText={t("dashboard.sessionAuthHelper")}
          />
          <StatCard
            label={t("dashboard.mongoStatusLabel")}
            value={mongoStatus.toUpperCase()}
            helperText={t("dashboard.mongoStatusHelper")}
          />
          <StatCard
            label={t("dashboard.redisCacheLabel")}
            value={redisLabel.toUpperCase()}
            helperText={t("dashboard.redisCacheHelper")}
          />
        </Grid>
      )}

      <KeyValueList
        columns={2}
        items={[
          { label: t("dashboard.userIdLabel"), value: <Text variant="code">{user.id}</Text> },
          { label: t("dashboard.emailLabel"), value: user.email ?? t("common.notProvided") },
          {
            label: t("dashboard.rolesLabel"),
            value: user.roles.length > 0 ? user.roles.join(", ") : t("common.noneAssigned"),
          },
          {
            label: t("dashboard.permissionsLabel"),
            value:
              user.permissions.length > 0
                ? t("dashboard.permissionsGranted", { count: user.permissions.length })
                : t("common.noneGranted"),
          },
        ]}
      />

      <PermissionGate
        permissions={["users.read"]}
        fallback={
          <Alert
            tone="info"
            title={t("dashboard.rbacExampleTitle")}
            message={t("dashboard.rbacExampleMessage")}
          />
        }
      >
        <Alert
          tone="success"
          title={t("dashboard.rbacVerifiedTitle")}
          message={t("dashboard.rbacVerifiedMessage")}
        />
      </PermissionGate>
    </Stack>
  );
}
