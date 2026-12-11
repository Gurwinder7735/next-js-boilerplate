import { describe, expect, it } from "vitest";
import { AppError } from "@/lib/errors";
import { normalizeRtkError, toFetchBaseQueryCustomError } from "./api-error";

describe("api-error", () => {
  it("converts AppError into FetchBaseQueryError CUSTOM_ERROR", () => {
    const err = new AppError({
      status: 422,
      code: "VALIDATION_ERROR",
      message: "Invalid input",
      retryable: false,
    });
    expect(toFetchBaseQueryCustomError(err)).toEqual({
      status: "CUSTOM_ERROR",
      error: "Invalid input",
      data: err.toJSON(),
    });
    expect(normalizeRtkError({ status: 404 }).code).toBe("NOT_FOUND");
  });
});
