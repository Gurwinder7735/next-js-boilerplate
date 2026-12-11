import type { UiRootSlice } from "./ui.types";

export const selectUiState = (state: UiRootSlice) => state.ui;
export const selectSidebarCollapsed = (state: UiRootSlice) => state.ui.sidebarCollapsed;
export const selectThemeMode = (state: UiRootSlice) => state.ui.themeMode;
