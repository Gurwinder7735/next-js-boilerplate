"use client";

import { useCallback } from "react";
import { useToast } from "@workspace/ui-components";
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
  const [updateWeightUnit, weightState] = useUpdateWeightUnitMutation();
  const [updateCycleType, cycleState] = useUpdateCycleTypeMutation();
  const [updateFallbackRate, rateState] = useUpdateFallbackRateMutation();
  const [updateAutoLock, lockState] = useUpdateAutoLockMutation();

  const saveWeightUnit = useCallback(
    async (unit: WeightUnit) => {
      try {
        await updateWeightUnit({ unit }).unwrap();
        toast.success("Weight unit updated.");
      } catch (err) {
        toast.error(getUserFriendlyErrorMessage(err));
      }
    },
    [toast, updateWeightUnit],
  );

  const saveCycleType = useCallback(
    async (type: CycleType) => {
      try {
        await updateCycleType({ type }).unwrap();
        toast.success("Settlement cycle updated.");
      } catch (err) {
        toast.error(getUserFriendlyErrorMessage(err));
      }
    },
    [toast, updateCycleType],
  );

  const saveFallbackRate = useCallback(
    async (rate: number) => {
      try {
        await updateFallbackRate({ rate }).unwrap();
        toast.success("Fallback rate updated.");
      } catch (err) {
        toast.error(getUserFriendlyErrorMessage(err));
      }
    },
    [toast, updateFallbackRate],
  );

  const saveAutoLock = useCallback(
    async (minutes: number) => {
      try {
        await updateAutoLock({ minutes }).unwrap();
        toast.success("Auto-lock timeout updated.");
      } catch (err) {
        toast.error(getUserFriendlyErrorMessage(err));
      }
    },
    [toast, updateAutoLock],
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
