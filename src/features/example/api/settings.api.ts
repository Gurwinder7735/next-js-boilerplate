import { API_TAGS } from "@/lib/api/api.constants";
import { EXAMPLE_BFF_ENDPOINTS } from "@/lib/api/endpoints";
import { baseApi } from "@/lib/api/root-api";
import type { ApiSuccessResponse } from "@/types";
import type {
  CycleType,
  SettingsRecord,
  ShopIdentityPayload,
  WeightUnit,
} from "../types/settings.types";

export const settingsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSettings: builder.query<SettingsRecord | null, void>({
      query: () => EXAMPLE_BFF_ENDPOINTS.SETTINGS,
      transformResponse: (res: ApiSuccessResponse<SettingsRecord | null>) => res.data,
      providesTags: [API_TAGS.SETTINGS],
    }),
    updateWeightUnit: builder.mutation<SettingsRecord, { unit: WeightUnit }>({
      query: (body) => ({
        url: EXAMPLE_BFF_ENDPOINTS.SETTINGS_WEIGHT_UNIT,
        method: "PATCH",
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<SettingsRecord>) => res.data,
      invalidatesTags: [API_TAGS.SETTINGS],
    }),
    updateCycleType: builder.mutation<SettingsRecord, { type: CycleType }>({
      query: (body) => ({
        url: EXAMPLE_BFF_ENDPOINTS.SETTINGS_CYCLE_TYPE,
        method: "PATCH",
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<SettingsRecord>) => res.data,
      invalidatesTags: [API_TAGS.SETTINGS],
    }),
    updateFallbackRate: builder.mutation<SettingsRecord, { rate: number }>({
      query: (body) => ({
        url: EXAMPLE_BFF_ENDPOINTS.SETTINGS_FALLBACK_RATE,
        method: "PATCH",
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<SettingsRecord>) => res.data,
      invalidatesTags: [API_TAGS.SETTINGS],
    }),
    updateAutoLock: builder.mutation<SettingsRecord, { minutes: number }>({
      query: (body) => ({
        url: EXAMPLE_BFF_ENDPOINTS.SETTINGS_AUTO_LOCK,
        method: "PATCH",
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<SettingsRecord>) => res.data,
      invalidatesTags: [API_TAGS.SETTINGS],
    }),
    updateShopIdentity: builder.mutation<SettingsRecord, ShopIdentityPayload>({
      query: (body) => ({
        url: EXAMPLE_BFF_ENDPOINTS.SETTINGS_SHOP_IDENTITY,
        method: "PATCH",
        body,
      }),
      transformResponse: (res: ApiSuccessResponse<SettingsRecord>) => res.data,
      invalidatesTags: [API_TAGS.SETTINGS],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetSettingsQuery,
  useUpdateWeightUnitMutation,
  useUpdateCycleTypeMutation,
  useUpdateFallbackRateMutation,
  useUpdateAutoLockMutation,
  useUpdateShopIdentityMutation,
} = settingsApi;
