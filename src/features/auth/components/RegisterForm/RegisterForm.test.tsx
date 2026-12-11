import { fireEvent, render, screen } from "@testing-library/react";
import { ThemeProvider } from "@workspace/ui-components";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { Provider } from "react-redux";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { makeStore } from "@/store";
import { RegisterForm } from "./RegisterForm";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}));

const server = setupServer(
  http.post("/api/auth/register", () =>
    HttpResponse.json(
      {
        success: false,
        error: { code: "NOT_IMPLEMENTED", message: "Registration not enabled on backend." },
      },
      { status: 501 },
    ),
  ),
);

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("RegisterForm", () => {
  it("validates fields and surfaces 501 backend contract error", async () => {
    const store = makeStore();
    render(
      <Provider store={store}>
        <ThemeProvider>
          <RegisterForm />
        </ThemeProvider>
      </Provider>,
    );

    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: "Ada Lovelace" } });
    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: "ada@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/^password/i), { target: { value: "secret1234" } });
    fireEvent.change(screen.getByLabelText(/confirm password/i), {
      target: { value: "secret1234" },
    });
    fireEvent.click(screen.getByRole("button", { name: /create account/i }));

    expect(await screen.findByText(/registration not enabled on backend/i)).toBeInTheDocument();
  });
});
