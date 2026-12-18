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
import { useI18n } from "@/i18n";
import { useGetSettingsQuery } from "../../api/settings.api";
import { useSettingsMutations } from "../../hooks/useSettingsMutations";
import { fallbackRateSchema, type FallbackRateFormValues } from "../../schemas/settings.schemas";
import type { CycleType, WeightUnit } from "../../types/settings.types";
import { formatCycleTypeLabel, formatWeightUnitLabel } from "../../utils/settings.utils";
import type { SettingsOverviewProps } from "./SettingsOverview.types";

export function SettingsOverview({ initialSettings, user }: SettingsOverviewProps) {
  const { t, format } = useI18n();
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
        title={t("dashboard.settings.loadErrorTitle")}
        onRetry={() => void refetch()}
      />
    );
  }

  if (!settings) {
    return (
      <EmptyState
        title={t("dashboard.settings.emptyTitle")}
        description={t("dashboard.settings.emptyDescription")}
        actionLabel={t("common.refresh")}
        onAction={() => void refetch()}
      />
    );
  }

  return (
    <Stack gap="lg">
      <Stack direction="row" justify="between" align="center" wrap>
        <Stack gap="xs">
          <Heading variant="h1">{t("dashboard.overviewTitle")}</Heading>
          <Text variant="body-sm" tone="muted">
            {t("dashboard.signedInAsSessionProxy", { name: user.displayName })}
          </Text>
        </Stack>
        <Badge
          label={t("dashboard.settings.protectedBadge")}
          tone="success"
          variant="soft"
          size="md"
        />
      </Stack>

      <Grid columns={3} gap="md">
        <StatCard
          label={t("dashboard.settings.weightUnitLabel")}
          value={settings.weightUnit}
          helperText={formatWeightUnitLabel(settings.weightUnit, t)}
        />
        <StatCard
          label={t("dashboard.settings.billingCycleLabel")}
          value={settings.cycleType}
          helperText={formatCycleTypeLabel(settings.cycleType, t)}
        />
        <StatCard
          label={t("dashboard.settings.autoLockLabel")}
          value={t("dashboard.settings.autoLockValue", {
            minutes: format.number(settings.autoLockMinutes),
          })}
          helperText={t("dashboard.settings.autoLockHelper")}
        />
      </Grid>

      <KeyValueList
        columns={2}
        items={[
          {
            label: t("dashboard.settings.backupPathLabel"),
            value: <Text variant="code">{settings.backupPath}</Text>,
          },
          {
            label: t("dashboard.settings.fallbackRateLabel"),
            value: format.number(settings.fallbackRate),
          },
          {
            label: t("dashboard.settings.shopNameLabel"),
            value: settings.shopName ?? t("common.notConfigured"),
          },
          {
            label: t("dashboard.settings.gstinLabel"),
            value: settings.shopGstin ?? t("common.notConfigured"),
          },
        ]}
      />

      <PermissionGate permissions={["settings:write"]}>
        <FormSection
          title={t("dashboard.settings.operationalPrefsTitle")}
          description={t("dashboard.settings.operationalPrefsDescription")}
          actions={
            <Button
              variant="primary"
              loading={isSaving}
              onClick={handleSubmit((values) => saveFallbackRate(values.rate))}
            >
              {t("dashboard.settings.saveFallbackRate")}
            </Button>
          }
        >
          <Grid columns={3} gap="md">
            <Select
              label={t("dashboard.settings.weightUnitLabel")}
              value={settings.weightUnit}
              options={[
                { label: t("dashboard.settings.litersLabel"), value: "L" },
                { label: t("dashboard.settings.kilogramsLabel"), value: "kg" },
              ]}
              onChange={(val) => void saveWeightUnit(val as WeightUnit)}
              disabled={isSaving}
            />
            <Select
              label={t("dashboard.settings.settlementCycleLabel")}
              value={settings.cycleType}
              options={[
                { label: t("dashboard.settings.monthlyLabel"), value: "MONTHLY" },
                { label: t("dashboard.settings.tenDayLabel"), value: "TEN_DAY" },
              ]}
              onChange={(val) => void saveCycleType(val as CycleType)}
              disabled={isSaving}
            />
            <Controller
              name="rate"
              control={control}
              render={({ field }) => (
                <NumberInput
                  label={t("dashboard.settings.fallbackRateLabel")}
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
