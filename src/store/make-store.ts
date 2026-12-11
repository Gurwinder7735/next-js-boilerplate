import { configureStore } from "@reduxjs/toolkit";
import { rootMiddleware } from "./root-middleware";
import { rootReducer, type RootState } from "./root-reducer";

export function makeStore(preloadedState?: Partial<RootState>) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    devTools: process.env.NODE_ENV !== "production",
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: {
          ignoredActions: ["api/executeQuery/fulfilled", "api/executeMutation/fulfilled"],
        },
      }).concat(rootMiddleware),
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore["dispatch"];
