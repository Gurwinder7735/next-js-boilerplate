export type WeightUnit = "L" | "kg";
export type CycleType = "MONTHLY" | "TEN_DAY";

export interface SettingsRecord {
  id: string;
  weightUnit: WeightUnit;
  fallbackRate: number;
  cycleType: CycleType;
  autoLockMinutes: number;
  backupPath: string;
  shopName?: string | null;
  shopAddress?: string | null;
  shopPhone?: string | null;
  shopGstin?: string | null;
  shopFssai?: string | null;
  updatedAt?: string;
}

export interface ShopIdentityPayload {
  name?: string;
  address?: string;
  phone?: string;
  gstin?: string;
  fssai?: string;
}
