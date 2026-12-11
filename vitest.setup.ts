import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// Node 25 throws SecurityError when accessing globalThis.localStorage without --localstorage-file
// unless overridden cleanly for in-memory test runs (needed by msw CookieStore).
try {
  void globalThis.localStorage;
} catch {
  const store = new Map<string, string>();
  const memoryStorage: Storage = {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
  Object.defineProperty(globalThis, "localStorage", {
    value: memoryStorage,
    configurable: true,
    writable: true,
  });
}

// Mock server-only so server utilities can be unit tested in Vitest
vi.mock("server-only", () => ({}));

afterEach(() => {
  cleanup();
});
