import { fireEvent, render, screen } from "@testing-library/react";
import { ThemeProvider } from "@workspace/ui-components";
import { Provider } from "react-redux";
import { describe, expect, it, vi } from "vitest";
import { makeStore } from "@/store";
import { DashboardLayout } from "./DashboardLayout";

describe("DashboardLayout", () => {
  it("renders brand, user menu, theme toggle, and children", () => {
    const store = makeStore();
    const onLogout = vi.fn();

    render(
      <Provider store={store}>
        <ThemeProvider>
          <DashboardLayout
            user={{
              id: "op",
              displayName: "Ada Operator",
              roles: ["operator"],
              permissions: ["settings:read"],
              authMode: "pin",
            }}
            onLogout={onLogout}
          >
            <div>Dashboard Body</div>
          </DashboardLayout>
        </ThemeProvider>
      </Provider>,
    );

    expect(screen.getByText("Dashboard Body")).toBeInTheDocument();
    expect(screen.getByText("Ada Operator")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /switch to dark mode/i }));
    expect(store.getState().ui.themeMode).toBe("dark");
  });
});
