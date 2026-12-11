import "server-only";

import axios, { AxiosError, type AxiosInstance, type AxiosRequestConfig } from "axios";
import { getServerEnv } from "@/config/env";
import { HTTP_HEADERS } from "@/constants";
import { AppError, normalizeHttpError, normalizeUnknownError } from "@/lib/errors";
import { logger } from "@/lib/logger";
import { createCorrelationId } from "@/lib/utils";

export interface ServerRequestOptions<TBody = unknown> {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  path: string;
  body?: TBody;
  params?: Record<string, string | number | boolean | undefined>;
  cookieHeader?: string;
  correlationId?: string;
  adminConfirmToken?: string;
  timeoutMs?: number;
  headers?: Record<string, string>;
}

export interface RawBackendResponse<T = unknown> {
  status: number;
  data: T;
  setCookieHeaders: string[];
  correlationId: string;
}

function buildBackendBaseUrl(): string {
  const env = getServerEnv();
  const base = env.BACKEND_API_URL.replace(/\/+$/, "");
  const version = env.API_VERSION.replace(/^\/+|\/+$/g, "");
  return `${base}/api/${version}`;
}

function createAxiosInstance(): AxiosInstance {
  const env = getServerEnv();
  return axios.create({
    baseURL: buildBackendBaseUrl(),
    timeout: env.INTERNAL_API_TIMEOUT_MS,
    headers: {
      [HTTP_HEADERS.ACCEPT]: "application/json",
    },
    // Allow callers (e.g. BFF proxy) to handle 4xx/5xx uniformly
    validateStatus: () => true,
  });
}

function normalizeAxiosFailure(error: unknown, correlationId: string): AppError {
  if (error instanceof AppError) return error;
  if (error instanceof AxiosError) {
    if (error.code === "ECONNABORTED" || error.message.toLowerCase().includes("timeout")) {
      return new AppError({
        status: 408,
        code: "TIMEOUT_ERROR",
        message: "Upstream service timed out.",
        correlationId,
        retryable: true,
      });
    }
    if (error.response) {
      return normalizeHttpError(error.response.status, error.response.data, correlationId);
    }
    return new AppError({
      status: 502,
      code: "BAD_GATEWAY",
      message: "Unable to reach upstream backend service.",
      correlationId,
      retryable: true,
    });
  }
  return normalizeUnknownError(error, correlationId);
}

/**
 * Low-level server-only HTTP call returning status, body, and Set-Cookie headers.
 * Used by Next.js BFF Route Handlers to forward cookies and normalized errors safely.
 */
export async function serverRawRequest<T = unknown, TBody = unknown>(
  options: ServerRequestOptions<TBody>,
): Promise<RawBackendResponse<T>> {
  const env = getServerEnv();
  const correlationId = options.correlationId ?? createCorrelationId();
  const client = createAxiosInstance();

  const headers: Record<string, string> = {
    [HTTP_HEADERS.CORRELATION_ID]: correlationId,
    ...(options.headers ?? {}),
  };

  if (options.cookieHeader) {
    headers.cookie = options.cookieHeader;
  }
  if (options.adminConfirmToken) {
    headers[HTTP_HEADERS.ADMIN_CONFIRM] = options.adminConfirmToken;
  }
  if (env.INTERNAL_API_KEY) {
    headers["x-internal-api-key"] = env.INTERNAL_API_KEY;
  }

  const config: AxiosRequestConfig = {
    method: options.method ?? "GET",
    url: options.path,
    data: options.body,
    params: options.params,
    timeout: options.timeoutMs ?? env.INTERNAL_API_TIMEOUT_MS,
    headers,
  };

  try {
    const response = await client.request<T>(config);
    const rawSetCookie = response.headers["set-cookie"];
    const setCookieHeaders = Array.isArray(rawSetCookie)
      ? rawSetCookie
      : typeof rawSetCookie === "string"
        ? [rawSetCookie]
        : [];
    const responseCorrelation =
      (typeof response.headers[HTTP_HEADERS.CORRELATION_ID] === "string"
        ? response.headers[HTTP_HEADERS.CORRELATION_ID]
        : undefined) ?? correlationId;

    return {
      status: response.status,
      data: response.data,
      setCookieHeaders,
      correlationId: responseCorrelation,
    };
  } catch (error) {
    const normalized = normalizeAxiosFailure(error, correlationId);
    logger.error("Server API raw request failed", {
      path: options.path,
      method: options.method ?? "GET",
      status: normalized.status,
      code: normalized.code,
      correlationId,
    });
    throw normalized;
  }
}

/**
 * Typed server-only API client for Server Components and Server Actions.
 * Throws normalized AppError on non-2xx responses.
 * Always uncached (private data safety) — use serverCachedFetch() for public cacheable GETs.
 */
export async function serverApiRequest<T, TBody = unknown>(
  options: ServerRequestOptions<TBody>,
): Promise<T> {
  const response = await serverRawRequest<T, TBody>({
    ...options,
    headers: {
      "cache-control": "no-store",
      ...(options.headers ?? {}),
    },
  });

  if (response.status < 200 || response.status >= 300) {
    throw normalizeHttpError(response.status, response.data, response.correlationId);
  }

  return response.data;
}

export const serverApiClient = {
  get: <T>(path: string, opts?: Omit<ServerRequestOptions, "method" | "path">) =>
    serverApiRequest<T>({ ...opts, method: "GET", path }),
  post: <T, TBody = unknown>(
    path: string,
    body?: TBody,
    opts?: Omit<ServerRequestOptions<TBody>, "method" | "path" | "body">,
  ) => serverApiRequest<T, TBody>({ ...opts, method: "POST", path, body }),
  put: <T, TBody = unknown>(
    path: string,
    body?: TBody,
    opts?: Omit<ServerRequestOptions<TBody>, "method" | "path" | "body">,
  ) => serverApiRequest<T, TBody>({ ...opts, method: "PUT", path, body }),
  patch: <T, TBody = unknown>(
    path: string,
    body?: TBody,
    opts?: Omit<ServerRequestOptions<TBody>, "method" | "path" | "body">,
  ) => serverApiRequest<T, TBody>({ ...opts, method: "PATCH", path, body }),
  delete: <T>(path: string, opts?: Omit<ServerRequestOptions, "method" | "path">) =>
    serverApiRequest<T>({ ...opts, method: "DELETE", path }),
};

export interface ServerCachedFetchOptions {
  revalidate?: number | false;
  tags?: string[];
  correlationId?: string;
}

/**
 * Public-only server fetch helper integrating with Next.js Data Cache & revalidation.
 * NEVER use this for authenticated or user-scoped requests.
 */
export async function serverCachedFetch<T>(
  path: string,
  options: ServerCachedFetchOptions = {},
): Promise<T> {
  const env = getServerEnv();
  const correlationId = options.correlationId ?? createCorrelationId();
  const url = `${buildBackendBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`;

  const response = await fetch(url, {
    method: "GET",
    headers: {
      [HTTP_HEADERS.ACCEPT]: "application/json",
      [HTTP_HEADERS.CORRELATION_ID]: correlationId,
    },
    next: {
      revalidate: options.revalidate ?? 60,
      tags: options.tags,
    },
  });

  const payload = (await response.json().catch(() => null)) as T | null;
  if (!response.ok) {
    throw normalizeHttpError(response.status, payload, correlationId);
  }
  if (payload === null) {
    throw new AppError({
      status: 502,
      code: "INVALID_RESPONSE",
      message: "Empty or non-JSON response from upstream service.",
      correlationId,
      retryable: false,
    });
  }
  void env;
  return payload;
}
