import { fireEvent, render, screen } from "@testing-library/react";
import { ThemeProvider } from "@workspace/ui-components";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { I18nProvider, LOCALE_COOKIE_NAME, defaultDictionary, getDictionary } from "@/i18n";
import { LocaleSwitcher } from "./LocaleSwitcher";

const pushMock = vi.fn();

vi.mock("next/navigation", () => ({
  usePathname: () => "/en/dashboard",
  useRouter: () => ({ push: pushMock, replace: vi.fn() }),
}));

describe("LocaleSwitcher", () => {
  beforeEach(() => {
    pushMock.mockReset();
  });

  it("renders active locale and switches route + persists cookie on change", async () => {
    render(
      <I18nProvider locale="en" dictionary={defaultDictionary}>
        <ThemeProvider>
          <LocaleSwitcher label="Language" />
        </ThemeProvider>
      </I18nProvider>,
    );

    const trigger = screen.getByRole("combobox");
    fireEvent.mouseDown(trigger);
    const hindiOption = await screen.findByRole("option", { name: "हिन्दी" });
    fireEvent.click(hindiOption);

    expect(document.cookie).toContain(`${LOCALE_COOKIE_NAME}=hi`);
    expect(pushMock).toHaveBeenCalledWith("/hi/dashboard");
  });

  it("renders translated aria-label when localized", async () => {
    const esDict = await getDictionary("es");
    render(
      <I18nProvider locale="es" dictionary={esDict}>
        <ThemeProvider>
          <LocaleSwitcher />
        </ThemeProvider>
      </I18nProvider>,
    );

    expect(screen.getByLabelText("Cambiar idioma")).toBeInTheDocument();
  });
});
