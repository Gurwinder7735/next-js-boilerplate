import { createTranslator, defaultDictionary, type TranslateFn } from "@/i18n";
import type { CycleType, WeightUnit } from "../types/settings.types";

const defaultT = createTranslator(defaultDictionary);

export function formatWeightUnitLabel(unit: WeightUnit, t: TranslateFn = defaultT): string {
  return unit === "L"
    ? t("dashboard.settings.litersLabel")
    : t("dashboard.settings.kilogramsLabel");
}

export function formatCycleTypeLabel(type: CycleType, t: TranslateFn = defaultT): string {
  return type === "MONTHLY"
    ? t("dashboard.settings.monthlyCycleLabel")
    : t("dashboard.settings.tenDayCycleLabel");
}
