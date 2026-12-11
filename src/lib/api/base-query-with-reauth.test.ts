import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { createBaseQueryWithReauth } from "./base-query-with-reauth";

const BASE = "http://localhost/api";
let accessTokenValid = false;
let refreshShouldSucceed = true;
let refreshCalls = 0;
let transientAttempts = 0;

const server = setupServer(
  http.get(`${BASE}/proxy/settings`, () => {
    if (!accessTokenValid) {
      return HttpResponse.json(
        { success: false, error: { code: "UNAUTHORIZED", message: "Expired" } },
        { status: 401 },
      );
    }
    return HttpResponse.json({ success: true, data: { weightUnit: "L" } });
  }),
  http.get(`${BASE}/proxy/other`, () => {
    if (!accessTokenValid) {
      return HttpResponse.json(
        { success: false, error: { code: "UNAUTHORIZED", message: "Expired" } },
        { status: 401 },
      );
    }
    return HttpResponse.json({ success: true, data: { ok: true } });
  }),
  http.post(`${BASE}/auth/refresh`, async () => {
    refreshCalls += 1;
    await new Promise((r) => setTimeout(r, 20));
    if (!refreshShouldSucceed) {
      return HttpResponse.json(
        { success: false, error: { code: "UNAUTHORIZED", message: "Invalid refresh" } },
        { status: 401 },
      );
    }
    accessTokenValid = true;
    return HttpResponse.json({ success: true });
  }),
  http.post(`${BASE}/auth/verify`, () => {
    return HttpResponse.json(
      { success: false, error: { code: "UNAUTHORIZED", message: "Incorrect PIN" } },
      { status: 401 },
    );
  }),
  http.get(`${BASE}/proxy/flaky`, () => {
    transientAttempts += 1;
    if (transientAttempts === 1) {
      return HttpResponse.json({ message: "Unavailable" }, { status: 503 });
    }
    return HttpResponse.json({ success: true, data: "recovered" });
  }),
  http.post(`${BASE}/proxy/flaky`, () => {
    transientAttempts += 1;
    return HttpResponse.json({ message: "Unavailable" }, { status: 503 });
  }),
);

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => {
  server.resetHandlers();
  accessTokenValid = false;
  refreshShouldSucceed = true;
  refreshCalls = 0;
  transientAttempts = 0;
});
afterAll(() => server.close());

function createMockBaseQueryApi() {
  return {
    signal: new AbortController().signal,
    abort: vi.fn(),
    dispatch: vi.fn(),
    getState: vi.fn(),
    extra: undefined,
    endpoint: "test",
    type: "query" as const,
  };
}

describe("baseQueryWithReauth", () => {
  it("coordinates concurrent 401 requests into a single refresh call and retries once", async () => {
    const baseQuery = createBaseQueryWithReauth(BASE);
    const api = createMockBaseQueryApi();

    const [res1, res2] = await Promise.all([
      baseQuery("/proxy/settings", api, {}),
      baseQuery("/proxy/other", api, {}),
    ]);

    expect(refreshCalls).toBe(1);
    expect(res1.error).toBeUndefined();
    expect(res2.error).toBeUndefined();
    expect(res1.data).toEqual({ success: true, data: { weightUnit: "L" } });
    expect(res2.data).toEqual({ success: true, data: { ok: true } });
  });

  it("clears auth session when refresh fails", async () => {
    refreshShouldSucceed = false;
    const baseQuery = createBaseQueryWithReauth(BASE);
    const api = createMockBaseQueryApi();

    const res = await baseQuery("/proxy/settings", api, {});

    expect(refreshCalls).toBe(1);
    expect(res.error?.status).toBe(401);
    expect(api.dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "auth/clearAuthSession" }),
    );
  });

  it("never triggers refresh for auth-excluded paths like /auth/verify", async () => {
    const baseQuery = createBaseQueryWithReauth(BASE);
    const api = createMockBaseQueryApi();

    const res = await baseQuery(
      { url: "/auth/verify", method: "POST", body: { pin: "0000" } },
      api,
      {},
    );

    expect(refreshCalls).toBe(0);
    expect(res.error?.status).toBe(401);
  });

  it("retries idempotent GET on 503 but never retries mutating POST on 503", async () => {
    const baseQuery = createBaseQueryWithReauth(BASE);
    const api = createMockBaseQueryApi();

    const getRes = await baseQuery("/proxy/flaky", api, {});
    expect(transientAttempts).toBe(2);
    expect(getRes.data).toEqual({ success: true, data: "recovered" });

    transientAttempts = 0;
    const postRes = await baseQuery({ url: "/proxy/flaky", method: "POST" }, api, {});
    expect(transientAttempts).toBe(1);
    expect(postRes.error?.status).toBe(503);
  });
});
