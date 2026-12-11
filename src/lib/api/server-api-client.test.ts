// @vitest-environment node
import axios, { AxiosError } from "axios";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppError } from "@/lib/errors";
import { serverApiClient, serverCachedFetch, serverRawRequest } from "./server-api-client";

describe("server-api-client", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("forwards cookie, correlationId, and adminConfirmToken via serverRawRequest", async () => {
    const requestMock = vi.fn().mockResolvedValue({
      status: 200,
      data: { success: true, data: { weightUnit: "L" } },
      headers: {
        "set-cookie": ["access_token=abc; HttpOnly; Path=/"],
        "x-correlation-id": "corr-1",
      },
    });
    vi.spyOn(axios, "create").mockReturnValue({ request: requestMock } as never);

    const res = await serverRawRequest({
      method: "PATCH",
      path: "/settings/weight-unit",
      body: { unit: "L" },
      cookieHeader: "access_token=old",
      correlationId: "corr-1",
      adminConfirmToken: "adm-token",
    });

    expect(res.status).toBe(200);
    expect(res.setCookieHeaders).toEqual(["access_token=abc; HttpOnly; Path=/"]);
    expect(requestMock).toHaveBeenCalledWith(
      expect.objectContaining({
        method: "PATCH",
        url: "/settings/weight-unit",
        headers: expect.objectContaining({
          cookie: "access_token=old",
          "x-correlation-id": "corr-1",
          "x-admin-confirm": "adm-token",
        }),
      }),
    );
  });

  it("throws normalized AppError on non-2xx responses and timeouts", async () => {
    const requestMock = vi.fn().mockResolvedValue({
      status: 401,
      data: { success: false, error: { code: "UNAUTHORIZED", message: "Expired" } },
      headers: {},
    });
    vi.spyOn(axios, "create").mockReturnValue({ request: requestMock } as never);

    await expect(serverApiClient.get("/settings")).rejects.toMatchObject({
      name: "AppError",
      status: 401,
      code: "UNAUTHORIZED",
    });

    const timeoutErr = new AxiosError("timeout of 10000ms exceeded", "ECONNABORTED");
    requestMock.mockRejectedValueOnce(timeoutErr);
    await expect(serverApiClient.get("/settings")).rejects.toBeInstanceOf(AppError);
  });

  it("supports public serverCachedFetch with Next.js revalidate options", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ status: "ok" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );

    const data = await serverCachedFetch<{ status: string }>("/health", {
      revalidate: 30,
      tags: ["health"],
    });
    expect(data).toEqual({ status: "ok" });
    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining("/api/v1/health"),
      expect.objectContaining({
        next: { revalidate: 30, tags: ["health"] },
      }),
    );
  });
});
