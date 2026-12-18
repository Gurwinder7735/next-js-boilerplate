import { fireEvent, render, screen } from "@testing-library/react";
import { ThemeProvider } from "@workspace/ui-components";
import { Provider } from "react-redux";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider, getDictionary } from "@/i18n";
import { makeStore } from "@/store";
import { DashboardLayout } from "./DashboardLayout";

const pushMock = vi.fn();
vi.mock("next/navigation", () => ({
  usePathname: () => "/en/dashboard",
  useRouter: () => ({ push: pushMock, replace: vi.fn() }),
}));

describe("DashboardLayout", () => {
  it("renders brand, user menu, theme toggle, navigation, and children", () => {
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
    expect(screen.getByRole("link", { name: /dashboard/i })).toHaveAttribute(
      "href",
      "/en/dashboard",
    );
    expect(screen.getByRole("button", { name: /open navigation menu/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /switch to dark mode/i }));
    expect(store.getState().ui.themeMode).toBe("dark");
  });

  it("renders translated navigation and locale-prefixed links when localized", async () => {
    const store = makeStore();
    const esDict = await getDictionary("es");

    render(
      <I18nProvider locale="es" dictionary={esDict}>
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
              onLogout={vi.fn()}
            >
              <div>Contenido</div>
            </DashboardLayout>
          </ThemeProvider>
        </Provider>
      </I18nProvider>,
    );

    expect(screen.getByRole("link", { name: /panel/i })).toHaveAttribute("href", "/es/dashboard");
    expect(screen.getByLabelText("Cambiar idioma")).toBeInTheDocument();
  });
});
