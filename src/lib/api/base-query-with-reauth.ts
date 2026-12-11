import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { AUTH_NO_REFRESH_PATHS } from "@/constants";
import { broadcastAuthEvent } from "@/lib/auth/multi-tab-sync";
import { clearAuthSession } from "@/store/slices/auth";
import { API_CONFIG, RETRYABLE_HTTP_STATUSES } from "./api.constants";
import { createBaseQuery, isMutatingRequest } from "./base-query";
import { BFF_AUTH_ENDPOINTS } from "./endpoints";

const TRANSIENT_GET_RETRY_STATUSES = new Set([502, 503, 504]);

function getRequestUrl(args: string | FetchArgs): string {
  return typeof args === "string" ? args : args.url;
}

function shouldSkipRefresh(url: string): boolean {
  return AUTH_NO_REFRESH_PATHS.some((path) => url.startsWith(path));
}

export function createBaseQueryWithReauth(
  baseUrl: string = API_CONFIG.baseUrl,
): BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> {
  const rawBaseQuery = createBaseQuery(baseUrl);
  let activeRefreshPromise: Promise<boolean> | null = null;

  async function runRefreshOnce(
    api: Parameters<BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError>>[1],
    extraOptions: Parameters<BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError>>[2],
  ): Promise<boolean> {
    if (!activeRefreshPromise) {
      activeRefreshPromise = (async () => {
        try {
          const refreshResult = await rawBaseQuery(
            { url: BFF_AUTH_ENDPOINTS.REFRESH, method: "POST" },
            api,
            extraOptions,
          );
          return !refreshResult.error;
        } catch {
          return false;
        } finally {
          activeRefreshPromise = null;
        }
      })();
    }
    return activeRefreshPromise;
  }

  return async (args, api, extraOptions) => {
    let result = await rawBaseQuery(args, api, extraOptions);
    const requestUrl = getRequestUrl(args);

    // Safe single retry ONLY for idempotent GET requests on transient 502/503/504 errors
    if (
      result.error &&
      !isMutatingRequest(args) &&
      typeof result.error.status === "number" &&
      TRANSIENT_GET_RETRY_STATUSES.has(result.error.status) &&
      RETRYABLE_HTTP_STATUSES.has(result.error.status)
    ) {
      result = await rawBaseQuery(args, api, extraOptions);
    }

    if (result.error && result.error.status === 401 && !shouldSkipRefresh(requestUrl)) {
      const refreshed = await runRefreshOnce(api, extraOptions);
      if (refreshed) {
        broadcastAuthEvent("REFRESHED");
        result = await rawBaseQuery(args, api, extraOptions);
      } else {
        api.dispatch(
          clearAuthSession({
            reason: "Your session has expired. Please sign in again.",
          }),
        );
        broadcastAuthEvent("LOGOUT");
      }
    }

    return result;
  };
}

export const baseQueryWithReauth = createBaseQueryWithReauth();
