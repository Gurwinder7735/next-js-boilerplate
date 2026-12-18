import { act, renderHook } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import type { ReactNode } from "react";
import { Provider } from "react-redux";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { makeStore, setAuthenticatedUser } from "@/store";
import { useAuth } from "./useAuth";
import { useCurrentUser } from "./useCurrentUser";
import { useHasPermission } from "./useHasPermission";
import { useHasRole } from "./useHasRole";
import { usePermissions } from "./usePermissions";

const replaceMock = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: replaceMock, push: vi.fn() }),
}));

const server = setupServer(
  http.post("/api/auth/logout", () => HttpResponse.json({ success: true })),
);
beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => {
  server.resetHandlers();
  replaceMock.mockReset();
});
afterAll(() => server.close());

describe("auth hooks", () => {
  it("exposes current user, roles, permissions, auth state, and logout", async () => {
    const store = makeStore();
    store.dispatch(
      setAuthenticatedUser({
        id: "u1",
        displayName: "Operator",
        roles: ["operator"],
        permissions: ["settings:read", "settings:write"],
        authMode: "pin",
      }),
    );

    const wrapper = ({ children }: { children: ReactNode }) => (
      <Provider store={store}>{children}</Provider>
    );

    const { result: authRes } = renderHook(() => useAuth(), { wrapper });
    const { result: userRes } = renderHook(() => useCurrentUser(), { wrapper });
    const { result: permsRes } = renderHook(() => usePermissions(), { wrapper });
    const { result: hasRoleSingle } = renderHook(() => useHasRole("operator"), { wrapper });
    const { result: hasRoleArray } = renderHook(() => useHasRole(["admin", "operator"]), {
      wrapper,
    });
    const { result: hasPermSingle } = renderHook(() => useHasPermission("settings:read"), {
      wrapper,
    });
    const { result: hasPermArray } = renderHook(() => useHasPermission(["settings:read"]), {
      wrapper,
    });

    expect(authRes.current.isAuthenticated).toBe(true);
    expect(userRes.current?.displayName).toBe("Operator");
    expect(permsRes.current.roles).toEqual(["operator"]);
    expect(hasRoleSingle.current).toBe(true);
    expect(hasRoleArray.current).toBe(true);
    expect(hasPermSingle.current).toBe(true);
    expect(hasPermArray.current).toBe(true);

    await act(async () => {
      await authRes.current.logout();
    });
    expect(replaceMock).toHaveBeenCalledWith("/en/login");
  });
});
