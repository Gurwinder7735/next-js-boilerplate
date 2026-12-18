import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ThemeProvider } from "@workspace/ui-components";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { Provider } from "react-redux";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { makeStore } from "@/store";
import { PinLoginForm } from "./PinLoginForm";

const replaceMock = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: replaceMock, push: vi.fn() }),
}));

let hasPin = true;
const server = setupServer(
  http.get("/api/auth/check-pin", () => HttpResponse.json({ hasPin })),
  http.post("/api/auth/verify", async ({ request }) => {
    const body = (await request.json()) as { pin: string };
    if (body.pin === "1234") {
      return HttpResponse.json({ success: true });
    }
    return HttpResponse.json(
      {
        success: false,
        error: { code: "UNAUTHORIZED", message: "Incorrect PIN. 4 attempts remaining" },
      },
      { status: 401 },
    );
  }),
  http.get("/api/auth/me", () =>
    HttpResponse.json({
      success: true,
      data: {
        id: "operator",
        displayName: "Authenticated Operator",
        roles: ["operator"],
        permissions: ["settings:read", "settings:write"],
        authMode: "pin",
      },
    }),
  ),
  http.post("/api/auth/setup", () => HttpResponse.json({ success: true })),
);

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => {
  server.resetHandlers();
  hasPin = true;
  replaceMock.mockReset();
});
afterAll(() => server.close());

describe("PinLoginForm", () => {
  it("validates PIN format, handles backend 401 error, and redirects on valid PIN", async () => {
    const store = makeStore();
    render(
      <Provider store={store}>
        <ThemeProvider>
          <PinLoginForm redirectTo="/dashboard" />
        </ThemeProvider>
      </Provider>,
    );

    const pinInput = await screen.findByLabelText(/access pin/i);
    fireEvent.change(pinInput, { target: { value: "12" } });
    fireEvent.click(screen.getByRole("button", { name: /unlock workspace/i }));

    expect(await screen.findByText(/pin must be 4-6 digits/i)).toBeInTheDocument();

    fireEvent.change(pinInput, { target: { value: "9999" } });
    fireEvent.click(screen.getByRole("button", { name: /unlock workspace/i }));
    expect(await screen.findByText(/incorrect pin/i)).toBeInTheDocument();

    fireEvent.change(pinInput, { target: { value: "1234" } });
    fireEvent.click(screen.getByRole("button", { name: /unlock workspace/i }));
    await waitFor(() => expect(replaceMock).toHaveBeenCalledWith("/en/dashboard"));
  });

  it("renders PIN setup flow when backend reports hasPin: false and submits setup", async () => {
    hasPin = false;
    const store = makeStore();
    render(
      <Provider store={store}>
        <ThemeProvider>
          <PinLoginForm />
        </ThemeProvider>
      </Provider>,
    );

    expect(await screen.findByText(/initial pin setup/i)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/^new pin/i), { target: { value: "1234" } });
    fireEvent.change(screen.getByLabelText(/confirm pin/i), { target: { value: "1234" } });
    fireEvent.click(screen.getByRole("button", { name: /configure pin/i }));

    expect(await screen.findByText(/pin configured/i)).toBeInTheDocument();
  });

  it("renders fallback verify view when check-pin fails", async () => {
    server.use(
      http.get("/api/auth/check-pin", () =>
        HttpResponse.json(
          { success: false, error: { code: "BAD_GATEWAY", message: "Backend offline" } },
          { status: 502 },
        ),
      ),
    );
    const store = makeStore();
    render(
      <Provider store={store}>
        <ThemeProvider>
          <PinLoginForm />
        </ThemeProvider>
      </Provider>,
    );

    expect(await screen.findByText(/backend check unavailable/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /retry backend check/i })).toBeInTheDocument();
  });
});
