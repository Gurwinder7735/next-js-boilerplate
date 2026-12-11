import { describe, expect, it } from "vitest";
import { selectSidebarCollapsed, selectThemeMode, selectUiState } from "./ui.selectors";
import {
  setSidebarCollapsed,
  setThemeMode,
  toggleSidebar,
  toggleThemeMode,
  uiReducer,
} from "./ui.slice";

describe("uiSlice & selectors", () => {
  it("toggles and sets sidebar and theme mode", () => {
    const initial = uiReducer(undefined, { type: "@@INIT" });
    expect(selectUiState({ ui: initial })).toEqual({ sidebarCollapsed: false, themeMode: "light" });
    expect(selectSidebarCollapsed({ ui: initial })).toBe(false);
    expect(selectThemeMode({ ui: initial })).toBe("light");

    const s1 = uiReducer(initial, toggleSidebar());
    expect(selectSidebarCollapsed({ ui: s1 })).toBe(true);

    const s2 = uiReducer(s1, setSidebarCollapsed(false));
    expect(selectSidebarCollapsed({ ui: s2 })).toBe(false);

    const s3 = uiReducer(s2, toggleThemeMode());
    expect(selectThemeMode({ ui: s3 })).toBe("dark");

    const s4 = uiReducer(s3, setThemeMode("light"));
    expect(selectThemeMode({ ui: s4 })).toBe("light");
  });
});
