import { fireEvent, render, screen } from "@testing-library/react";
import { ThemeProvider } from "@workspace/ui-components";
import { describe, expect, it, vi } from "vitest";
import { AppError } from "@/lib/errors";
import { GlobalErrorFallback } from "./GlobalErrorFallback";

describe("GlobalErrorFallback", () => {
  it("renders error code, message, and retry handler", () => {
    const onRetry = vi.fn();
    const err = new AppError({
      status: 403,
      code: "FORBIDDEN",
      message: "You cannot view this resource.",
      correlationId: "corr-99",
      retryable: false,
    });

    render(
      <ThemeProvider>
        <GlobalErrorFallback error={err} onRetry={onRetry} />
      </ThemeProvider>,
    );

    expect(screen.getByText("You cannot view this resource.")).toBeInTheDocument();
    expect(screen.getByText(/FORBIDDEN/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /try again/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("maps 404, network, 500, and generic errors to appropriate variants", () => {
    const { rerender } = render(
      <ThemeProvider>
        <GlobalErrorFallback
          error={
            new AppError({ status: 404, code: "NOT_FOUND", message: "Missing", retryable: false })
          }
        />
      </ThemeProvider>,
    );
    expect(screen.getByText("Missing")).toBeInTheDocument();

    rerender(
      <ThemeProvider>
        <GlobalErrorFallback
          error={
            new AppError({ status: 0, code: "NETWORK_ERROR", message: "Offline", retryable: true })
          }
        />
      </ThemeProvider>,
    );
    expect(screen.getByText("Offline")).toBeInTheDocument();

    rerender(
      <ThemeProvider>
        <GlobalErrorFallback
          error={
            new AppError({
              status: 500,
              code: "INTERNAL_ERROR",
              message: "Server down",
              retryable: true,
            })
          }
        />
      </ThemeProvider>,
    );
    expect(screen.getByText("Server down")).toBeInTheDocument();

    rerender(
      <ThemeProvider>
        <GlobalErrorFallback />
      </ThemeProvider>,
    );
    expect(screen.getByText(/something went wrong/i)).toBeInTheDocument();
  });
});
