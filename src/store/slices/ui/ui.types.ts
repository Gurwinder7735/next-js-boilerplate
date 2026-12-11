export type UiThemeMode = "light" | "dark";

export interface UiState {
  sidebarCollapsed: boolean;
  themeMode: UiThemeMode;
}

export interface UiRootSlice {
  ui: UiState;
}
