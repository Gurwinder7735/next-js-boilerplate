// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppError } from "@/lib/errors";

const cookiesMock = vi.fn();
const redirectMock = vi.fn((url: string) => {
  throw new Error(`NEXT_REDIRECT:${url}`);
});
const getMock = vi.fn();

vi.mock("next/headers", () => ({
  cookies: () => cookiesMock(),
}));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => redirectMock(url),
}));
vi.mock("@/lib/api/server-api-client", () => ({
  serverApiClient: {
    get: (...args: unknown[]) => getMock(...args),
  },
}));

import { getServerSession, requireServerSession } from "./server-session";

describe("server-session", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns null when access_token cookie is absent", async () => {
    cookiesMock.mockResolvedValue({
      get: () => undefined,
      getAll: () => [],
    });
    expect(await getServerSession()).toBeNull();
  });

  it("verifies session against backend /auth/me by default", async () => {
    cookiesMock.mockResolvedValue({
      get: (name: string) => (name === "access_token" ? { value: "jwt" } : undefined),
      getAll: () => [{ name: "access_token", value: "jwt" }],
    });
    getMock.mockResolvedValue({
      success: true,
      data: {
        id: "u-1",
        email: "ada@example.com",
        displayName: "Ada Lovelace",
        roles: ["admin"],
        permissions: ["users.read"],
        authMode: "credentials",
      },
    });

    const user = await getServerSession();
    expect(user?.id).toBe("u-1");
    expect(user?.email).toBe("ada@example.com");
    expect(getMock).toHaveBeenCalledWith("/auth/me", { cookieHeader: "access_token=jwt" });
  });

  it("returns null on 401 and redirects in requireServerSession", async () => {
    cookiesMock.mockResolvedValue({
      get: (name: string) => (name === "access_token" ? { value: "expired" } : undefined),
      getAll: () => [{ name: "access_token", value: "expired" }],
    });
    getMock.mockRejectedValue(
      new AppError({ status: 401, code: "UNAUTHORIZED", message: "Expired", retryable: false }),
    );

    expect(await getServerSession()).toBeNull();
    await expect(requireServerSession("/login")).rejects.toThrow("NEXT_REDIRECT:/login");
  });
});
