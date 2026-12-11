import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { type AppError, normalizeUnknownError } from "@/lib/errors";

export function toFetchBaseQueryCustomError(error: AppError): FetchBaseQueryError {
  return {
    status: "CUSTOM_ERROR",
    error: error.message,
    data: error.toJSON(),
  };
}

export function normalizeRtkError(error: unknown): AppError {
  return normalizeUnknownError(error);
}
