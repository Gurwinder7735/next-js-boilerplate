"use client";

import { useCallback } from "react";
import { useToast } from "@workspace/ui-components";
import { useTranslations } from "@/i18n";
import { getUserFriendlyErrorMessage } from "@/lib/errors";
import {
  useUpdateAutoLockMutation,
  useUpdateCycleTypeMutation,
  useUpdateFallbackRateMutation,
  useUpdateWeightUnitMutation,
} from "../api/settings.api";
import type { CycleType, WeightUnit } from "../types/settings.types";

export function useSettingsMutations() {
  const toast = useToast();
  const t = useTranslations();
  const [updateWeightUnit, weightState] = useUpdateWeightUnitMutation();
  const [updateCycleType, cycleState] = useUpdateCycleTypeMutation();
  const [updateFallbackRate, rateState] = useUpdateFallbackRateMutation();
  const [updateAutoLock, lockState] = useUpdateAutoLockMutation();

  const saveWeightUnit = useCallback(
    async (unit: WeightUnit) => {
      try {
        await updateWeightUnit({ unit }).unwrap();
        toast.success(t("dashboard.settings.weightUnitUpdatedToast"));
      } catch (err) {
        toast.error(getUserFriendlyErrorMessage(err));
      }
    },
    [t, toast, updateWeightUnit],
  );

  const saveCycleType = useCallback(
    async (type: CycleType) => {
      try {
        await updateCycleType({ type }).unwrap();
        toast.success(t("dashboard.settings.settlementCycleUpdatedToast"));
      } catch (err) {
        toast.error(getUserFriendlyErrorMessage(err));
      }
    },
    [t, toast, updateCycleType],
  );

  const saveFallbackRate = useCallback(
    async (rate: number) => {
      try {
        await updateFallbackRate({ rate }).unwrap();
        toast.success(t("dashboard.settings.fallbackRateUpdatedToast"));
      } catch (err) {
        toast.error(getUserFriendlyErrorMessage(err));
      }
    },
    [t, toast, updateFallbackRate],
  );

  const saveAutoLock = useCallback(
    async (minutes: number) => {
      try {
        await updateAutoLock({ minutes }).unwrap();
        toast.success(t("dashboard.settings.autoLockUpdatedToast"));
      } catch (err) {
        toast.error(getUserFriendlyErrorMessage(err));
      }
    },
    [t, toast, updateAutoLock],
  );

  return {
    saveWeightUnit,
    saveCycleType,
    saveFallbackRate,
    saveAutoLock,
    isSaving:
      weightState.isLoading || cycleState.isLoading || rateState.isLoading || lockState.isLoading,
  };
}
