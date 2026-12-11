import { API_TAGS } from "@/lib/api/api.constants";
import { EXAMPLE_BFF_ENDPOINTS } from "@/lib/api/endpoints";
import { baseApi } from "@/lib/api/root-api";

export interface HealthIndicatorStatus {
  status: string;
  mode?: string;
  message?: string;
}

export interface BackendHealthReadiness {
  status: string;
  info?: Record<string, HealthIndicatorStatus>;
  error?: Record<string, HealthIndicatorStatus>;
  details?: Record<string, HealthIndicatorStatus>;
}

export const healthApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getBackendHealth: builder.query<BackendHealthReadiness, void>({
      query: () => EXAMPLE_BFF_ENDPOINTS.HEALTH_READY,
      providesTags: [API_TAGS.HEALTH],
    }),
  }),
  overrideExisting: false,
});

export const { useGetBackendHealthQuery } = healthApi;
