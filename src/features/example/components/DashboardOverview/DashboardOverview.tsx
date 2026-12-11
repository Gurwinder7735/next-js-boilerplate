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
import { useGetBackendHealthQuery } from "../../api/health.api";
import type { DashboardOverviewProps } from "./DashboardOverview.types";

export function DashboardOverview({ initialHealth, user }: DashboardOverviewProps) {
  const { data, isLoading, isFetching, isError, refetch } = useGetBackendHealthQuery();
  const health = data ?? initialHealth;
  const mongoStatus =
    health?.info?.mongodb?.status ?? health?.details?.mongodb?.status ?? "unknown";
  const redisInfo = health?.info?.redis ?? health?.details?.redis;
  const redisLabel = redisInfo?.mode === "disabled" ? "Disabled" : (redisInfo?.status ?? "unknown");

  return (
    <Stack gap="lg">
      <Stack direction="row" justify="between" align="center" wrap>
        <Stack gap="xs">
          <Heading variant="h1">Workspace Overview</Heading>
          <Text variant="body-sm" tone="muted">
            Signed in as {user.displayName} via same-origin Next.js BFF proxy.
          </Text>
        </Stack>
        <Stack direction="row" gap="sm" align="center">
          <Badge
            label={health?.status === "ok" ? "Backend Connected" : "Backend Check Pending"}
            tone={health?.status === "ok" ? "success" : "warning"}
            variant="soft"
            size="md"
          />
          <Button variant="secondary" size="sm" loading={isFetching} onClick={() => void refetch()}>
            Refresh Status
          </Button>
        </Stack>
      </Stack>

      {isError && !health ? (
        <Alert
          tone="warning"
          title="Backend Health Unavailable"
          message="Ensure nest-js-boilerplate is running and BACKEND_API_URL is configured."
        />
      ) : null}

      {isLoading && !health ? (
        <Skeleton variant="stats" count={3} />
      ) : (
        <Grid columns={3} gap="md">
          <StatCard
            label="Session Auth"
            value={user.authMode.toUpperCase()}
            helperText="Verified via HttpOnly cookie + /api/v1/auth/me"
          />
          <StatCard
            label="MongoDB Status"
            value={mongoStatus.toUpperCase()}
            helperText="Checked via /api/proxy/health/readiness"
          />
          <StatCard
            label="Redis Cache"
            value={redisLabel.toUpperCase()}
            helperText="Optional infrastructure service"
          />
        </Grid>
      )}

      <KeyValueList
        columns={2}
        items={[
          { label: "User ID", value: <Text variant="code">{user.id}</Text> },
          { label: "Email", value: user.email ?? "Not provided" },
          {
            label: "Roles",
            value: user.roles.length > 0 ? user.roles.join(", ") : "None assigned",
          },
          {
            label: "Permissions",
            value:
              user.permissions.length > 0 ? `${user.permissions.length} granted` : "None granted",
          },
        ]}
      />

      <PermissionGate
        permissions={["users.read"]}
        fallback={
          <Alert
            tone="info"
            title="RBAC Example"
            message="Users with the users.read permission see administrative capabilities here."
          />
        }
      >
        <Alert
          tone="success"
          title="RBAC Verified"
          message="Your account holds users.read permission and can inject feature modules consuming /api/proxy/users, /api/proxy/roles, and custom backend endpoints."
        />
      </PermissionGate>
    </Stack>
  );
}
