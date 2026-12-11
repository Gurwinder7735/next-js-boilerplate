import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ThemeProvider } from "@workspace/ui-components";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { Provider } from "react-redux";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { makeStore, setAuthenticatedUser } from "@/store";
import { SettingsOverview } from "./SettingsOverview";

const initialSettings = {
  id: "singleton",
  weightUnit: "L" as const,
  fallbackRate: 42,
  cycleType: "MONTHLY" as const,
  autoLockMinutes: 5,
  backupPath: "~/MilkDairyBackups",
  shopName: "Sunrise Dairy",
};

const server = setupServer(
  http.get("/api/proxy/settings", () =>
    HttpResponse.json({ success: true, data: initialSettings }),
  ),
  http.patch("/api/proxy/settings/fallback-rate", async ({ request }) => {
    const body = (await request.json()) as { rate: number };
    return HttpResponse.json({
      success: true,
      data: { ...initialSettings, fallbackRate: body.rate },
    });
  }),
);

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("SettingsOverview", () => {
  it("renders initial settings and saves fallback rate via RTK Query", async () => {
    const store = makeStore();
    const user = {
      id: "op",
      displayName: "Operator",
      roles: ["operator"],
      permissions: ["settings:read", "settings:write"],
      authMode: "pin" as const,
    };
    store.dispatch(setAuthenticatedUser(user));

    render(
      <Provider store={store}>
        <ThemeProvider>
          <SettingsOverview initialSettings={initialSettings} user={user} />
        </ThemeProvider>
      </Provider>,
    );

    expect(screen.getByText("Sunrise Dairy")).toBeInTheDocument();
    expect(screen.getByText("MONTHLY")).toBeInTheDocument();

    const rateInput = screen.getByLabelText(/fallback rate/i);
    fireEvent.change(rateInput, { target: { value: "55" } });
    fireEvent.click(screen.getByRole("button", { name: /save fallback rate/i }));

    await waitFor(() => {
      expect(screen.getByText("Fallback rate updated.")).toBeInTheDocument();
    });
  });

  it("renders empty state when query returns null", async () => {
    const store = makeStore();
    const user = {
      id: "op",
      displayName: "Operator",
      roles: ["operator"],
      permissions: ["settings:read", "settings:write"],
      authMode: "pin" as const,
    };
    store.dispatch(setAuthenticatedUser(user));

    server.use(
      http.get("/api/proxy/settings", () => HttpResponse.json({ success: true, data: null })),
    );

    render(
      <Provider store={store}>
        <ThemeProvider>
          <SettingsOverview initialSettings={null} user={user} />
        </ThemeProvider>
      </Provider>,
    );

    expect(await screen.findByText(/no workspace settings initialized/i)).toBeInTheDocument();
  });

  it("renders error fallback when query fails", async () => {
    server.use(
      http.get("/api/proxy/settings", () =>
        HttpResponse.json(
          { success: false, error: { code: "INTERNAL_ERROR", message: "Settings error" } },
          { status: 500 },
        ),
      ),
    );

    const errorStore = makeStore();
    const user = {
      id: "op",
      displayName: "Operator",
      roles: ["operator"],
      permissions: ["settings:read", "settings:write"],
      authMode: "pin" as const,
    };
    errorStore.dispatch(setAuthenticatedUser(user));

    render(
      <Provider store={errorStore}>
        <ThemeProvider>
          <SettingsOverview initialSettings={null} user={user} />
        </ThemeProvider>
      </Provider>,
    );

    expect(await screen.findByText(/could not load workspace settings/i)).toBeInTheDocument();
  });
});
