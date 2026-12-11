"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Badge,
  Button,
  EmptyState,
  FormSection,
  Grid,
  Heading,
  KeyValueList,
  NumberInput,
  Select,
  Skeleton,
  Stack,
  StatCard,
  Text,
} from "@workspace/ui-components";
import { GlobalErrorFallback } from "@/components/feedback/GlobalErrorFallback";
import { PermissionGate } from "@/components/shared/PermissionGate";
import { useGetSettingsQuery } from "../../api/settings.api";
import { useSettingsMutations } from "../../hooks/useSettingsMutations";
import { fallbackRateSchema, type FallbackRateFormValues } from "../../schemas/settings.schemas";
import type { CycleType, WeightUnit } from "../../types/settings.types";
import { formatCycleTypeLabel, formatWeightUnitLabel } from "../../utils/settings.utils";
import type { SettingsOverviewProps } from "./SettingsOverview.types";

export function SettingsOverview({ initialSettings, user }: SettingsOverviewProps) {
  const { data, isLoading, isError, error, refetch } = useGetSettingsQuery();
  const settings = data ?? initialSettings ?? null;
  const { saveWeightUnit, saveCycleType, saveFallbackRate, isSaving } = useSettingsMutations();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FallbackRateFormValues>({
    resolver: zodResolver(fallbackRateSchema),
    defaultValues: { rate: settings?.fallbackRate ?? 0 },
  });

  useEffect(() => {
    if (settings) {
      reset({ rate: settings.fallbackRate });
    }
  }, [settings, reset]);

  if (isLoading && !settings) {
    return (
      <Stack gap="lg">
        <Skeleton variant="stats" count={3} />
        <Skeleton variant="card" count={1} />
      </Stack>
    );
  }

  if (isError && !settings) {
    return (
      <GlobalErrorFallback
        error={error}
        title="Could not load workspace settings"
        onRetry={() => void refetch()}
      />
    );
  }

  if (!settings) {
    return (
      <EmptyState
        title="No workspace settings initialized"
        description="Configure your backend PIN and settings to populate the workspace."
        actionLabel="Refresh"
        onAction={() => void refetch()}
      />
    );
  }

  return (
    <Stack gap="lg">
      <Stack direction="row" justify="between" align="center" wrap>
        <Stack gap="xs">
          <Heading variant="h1">Workspace Overview</Heading>
          <Text variant="body-sm" tone="muted">
            Signed in as {user.displayName} via BFF session proxy.
          </Text>
        </Stack>
        <Badge label="Protected SSR + RTK Query" tone="success" variant="soft" size="md" />
      </Stack>

      <Grid columns={3} gap="md">
        <StatCard
          label="Weight Unit"
          value={settings.weightUnit}
          helperText={formatWeightUnitLabel(settings.weightUnit)}
        />
        <StatCard
          label="Billing Cycle"
          value={settings.cycleType}
          helperText={formatCycleTypeLabel(settings.cycleType)}
        />
        <StatCard
          label="Auto-Lock Timeout"
          value={`${settings.autoLockMinutes} min`}
          helperText="Inactivity lock duration"
        />
      </Grid>

      <KeyValueList
        columns={2}
        items={[
          { label: "Backup Path", value: <Text variant="code">{settings.backupPath}</Text> },
          { label: "Fallback Rate", value: `${settings.fallbackRate}` },
          { label: "Shop Name", value: settings.shopName ?? "Not configured" },
          { label: "GSTIN", value: settings.shopGstin ?? "Not configured" },
        ]}
      />

      <PermissionGate permissions={["settings:write"]}>
        <FormSection
          title="Operational Preferences"
          description="Updates are dispatched through /api/proxy/settings/* with CSRF protection and RTK Query tag invalidation."
          actions={
            <Button
              variant="primary"
              loading={isSaving}
              onClick={handleSubmit((values) => saveFallbackRate(values.rate))}
            >
              Save Fallback Rate
            </Button>
          }
        >
          <Grid columns={3} gap="md">
            <Select
              label="Weight Unit"
              value={settings.weightUnit}
              options={[
                { label: "Liters (L)", value: "L" },
                { label: "Kilograms (kg)", value: "kg" },
              ]}
              onChange={(val) => void saveWeightUnit(val as WeightUnit)}
              disabled={isSaving}
            />
            <Select
              label="Settlement Cycle"
              value={settings.cycleType}
              options={[
                { label: "Monthly", value: "MONTHLY" },
                { label: "10-Day", value: "TEN_DAY" },
              ]}
              onChange={(val) => void saveCycleType(val as CycleType)}
              disabled={isSaving}
            />
            <Controller
              name="rate"
              control={control}
              render={({ field }) => (
                <NumberInput
                  label="Fallback Rate"
                  name={field.name}
                  value={field.value}
                  min={0}
                  max={1000}
                  step={0.5}
                  onChange={(next) => field.onChange(next ?? 0)}
                  error={errors.rate?.message}
                  disabled={isSaving}
                />
              )}
            />
          </Grid>
        </FormSection>
      </PermissionGate>
    </Stack>
  );
}
