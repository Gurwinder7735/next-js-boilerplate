import { fireEvent, render, screen } from "@testing-library/react";
import { ThemeProvider } from "@workspace/ui-components";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { Provider } from "react-redux";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { makeStore } from "@/store";
import { ForgotPasswordForm } from "./ForgotPasswordForm";

let shouldSucceed = false;
const server = setupServer(
  http.post("/api/auth/forgot-password", () => {
    if (shouldSucceed) {
      return HttpResponse.json({ success: true });
    }
    return HttpResponse.json(
      { success: false, error: { code: "NOT_IMPLEMENTED", message: "Not enabled" } },
      { status: 501 },
    );
  }),
);

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => {
  server.resetHandlers();
  shouldSucceed = false;
});
afterAll(() => server.close());

describe("ForgotPasswordForm", () => {
  it("submits email and displays success or error state", async () => {
    const store = makeStore();
    render(
      <Provider store={store}>
        <ThemeProvider>
          <ForgotPasswordForm />
        </ThemeProvider>
      </Provider>,
    );

    const emailInput = screen.getByLabelText(/account email/i);
    fireEvent.change(emailInput, { target: { value: "ada@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: /send reset link/i }));
    expect(await screen.findByText(/not enabled/i)).toBeInTheDocument();

    shouldSucceed = true;
    fireEvent.click(screen.getByRole("button", { name: /send reset link/i }));
    expect(await screen.findByText(/recovery instructions have been sent/i)).toBeInTheDocument();
  });
});
