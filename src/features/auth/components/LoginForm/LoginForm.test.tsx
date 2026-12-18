import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ThemeProvider } from "@workspace/ui-components";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { Provider } from "react-redux";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { makeStore } from "@/store";
import { LoginForm } from "./LoginForm";

const replaceMock = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: replaceMock, push: vi.fn() }),
}));

const server = setupServer(
  http.post("/api/auth/login", async ({ request }) => {
    const body = (await request.json()) as { email: string; password: string };
    if (body.email === "ada@example.com" && body.password === "StrongPass123!") {
      return HttpResponse.json({
        success: true,
        data: {
          user: {
            id: "u-1",
            email: "ada@example.com",
            displayName: "Ada Lovelace",
            roles: ["admin"],
            permissions: ["users.read"],
            authMode: "credentials",
          },
        },
      });
    }
    return HttpResponse.json(
      {
        success: false,
        error: { code: "UNAUTHORIZED", message: "Invalid email or password" },
      },
      { status: 401 },
    );
  }),
);

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => {
  server.resetHandlers();
  replaceMock.mockReset();
});
afterAll(() => server.close());

describe("LoginForm", () => {
  it("validates fields, surfaces backend 401 errors, and redirects on login", async () => {
    const store = makeStore();
    render(
      <Provider store={store}>
        <ThemeProvider>
          <LoginForm redirectTo="/dashboard" />
        </ThemeProvider>
      </Provider>,
    );

    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: "not-an-email" },
    });
    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));
    expect(await screen.findByText(/enter a valid email address/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: "ada@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/^password/i), { target: { value: "WrongPass" } });
    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));
    expect(await screen.findByText(/invalid email or password/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/^password/i), {
      target: { value: "StrongPass123!" },
    });
    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));
    await waitFor(() => expect(replaceMock).toHaveBeenCalledWith("/en/dashboard"));
    expect(store.getState().auth.user?.email).toBe("ada@example.com");
  });
});
