import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { UiState, UiThemeMode } from "./ui.types";

const initialState: UiState = {
  sidebarCollapsed: false,
  themeMode: "light",
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    setSidebarCollapsed(state, action: PayloadAction<boolean>) {
      state.sidebarCollapsed = action.payload;
    },
    toggleSidebar(state) {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
    setThemeMode(state, action: PayloadAction<UiThemeMode>) {
      state.themeMode = action.payload;
    },
    toggleThemeMode(state) {
      state.themeMode = state.themeMode === "light" ? "dark" : "light";
    },
  },
});

export const { setSidebarCollapsed, toggleSidebar, setThemeMode, toggleThemeMode } =
  uiSlice.actions;
export const uiReducer = uiSlice.reducer;
