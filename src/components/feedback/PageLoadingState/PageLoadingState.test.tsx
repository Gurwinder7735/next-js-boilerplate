import { render } from "@testing-library/react";
import { ThemeProvider } from "@workspace/ui-components";
import { describe, expect, it } from "vitest";
import { PageLoadingState } from "./PageLoadingState";

describe("PageLoadingState", () => {
  it("renders dashboard, form, and table skeleton variants", () => {
    const { container, rerender } = render(
      <ThemeProvider>
        <PageLoadingState variant="dashboard" />
      </ThemeProvider>,
    );
    expect(container.firstChild).not.toBeNull();

    rerender(
      <ThemeProvider>
        <PageLoadingState variant="form" />
      </ThemeProvider>,
    );
    expect(container.firstChild).not.toBeNull();

    rerender(
      <ThemeProvider>
        <PageLoadingState variant="table" />
      </ThemeProvider>,
    );
    expect(container.firstChild).not.toBeNull();
  });
});
