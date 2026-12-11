import { combineReducers } from "@reduxjs/toolkit";
import { baseApi } from "@/lib/api/root-api";
import { authReducer } from "./slices/auth";
import { uiReducer } from "./slices/ui";

export const rootReducer = combineReducers({
  [baseApi.reducerPath]: baseApi.reducer,
  auth: authReducer,
  ui: uiReducer,
});

export type RootState = ReturnType<typeof rootReducer>;
