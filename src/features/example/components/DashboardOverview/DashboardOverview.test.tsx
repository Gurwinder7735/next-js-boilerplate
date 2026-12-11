import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ThemeProvider } from "@workspace/ui-components";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { Provider } from "react-redux";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { makeStore, setAuthenticatedUser } from "@/store";
import { DashboardOverview } from "./DashboardOverview";

const server = setupServer(
  http.get("/api/proxy/health/readiness", () =>
    HttpResponse.json({
      status: "ok",
      info: {
        mongodb: { status: "up" },
        redis: { status: "up", mode: "disabled" },
      },
    }),
  ),
);

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("DashboardOverview", () => {
  it("renders user session metadata, backend health, and RBAC gate", async () => {
    const store = makeStore();
    const user = {
      id: "507f1f77bcf86cd799439011",
      email: "ada@example.com",
      displayName: "Ada Lovelace",
      roles: ["admin"],
      permissions: ["users.read"],
      authMode: "credentials" as const,
    };
    store.dispatch(setAuthenticatedUser(user));

    render(
      <Provider store={store}>
        <ThemeProvider>
          <DashboardOverview
            initialHealth={{
              status: "ok",
              info: { mongodb: { status: "up" }, redis: { status: "up", mode: "disabled" } },
            }}
            user={user}
          />
        </ThemeProvider>
      </Provider>,
    );

    expect(screen.getByText(/ada@example.com/i)).toBeInTheDocument();
    expect(screen.getByText(/rbac verified/i)).toBeInTheDocument();
    expect(screen.getByText("UP")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /refresh status/i }));
    await waitFor(() => expect(screen.getByText(/backend connected/i)).toBeInTheDocument());
  });
});
