"use client";

import { useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { makeStore, type AppStore, type RootState } from "@/store";

export interface StoreProviderProps {
  children: ReactNode;
  preloadedState?: Partial<RootState>;
}

/**
 * Client-side Redux store provider.
 * Lazy useState initializer creates one isolated store per browser mount
 * and never shares a global mutable store across server requests.
 */
export function StoreProvider({ children, preloadedState }: StoreProviderProps) {
  const [store] = useState<AppStore>(() => makeStore(preloadedState));
  return <Provider store={store}>{children}</Provider>;
}
