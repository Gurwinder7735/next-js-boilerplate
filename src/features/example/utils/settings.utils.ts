import type { CycleType, WeightUnit } from "../types/settings.types";

export function formatWeightUnitLabel(unit: WeightUnit): string {
  return unit === "L" ? "Liters (L)" : "Kilograms (kg)";
}

export function formatCycleTypeLabel(type: CycleType): string {
  return type === "MONTHLY" ? "Monthly Cycle" : "10-Day Cycle";
}
