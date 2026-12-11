import { describe, expect, it, vi } from "vitest";
import { AUTH_STORAGE_EVENT_KEY } from "@/constants";
import { broadcastAuthEvent, subscribeAuthEvents } from "./multi-tab-sync";

describe("multi-tab auth sync", () => {
  it("dispatches and receives storage sync events across tabs", () => {
    const handler = vi.fn();
    const unsubscribe = subscribeAuthEvents(handler);

    const payload = JSON.stringify({ type: "LOGOUT", timestamp: 1234 });
    window.dispatchEvent(
      new StorageEvent("storage", {
        key: AUTH_STORAGE_EVENT_KEY,
        newValue: payload,
      }),
    );

    expect(handler).toHaveBeenCalledWith({ type: "LOGOUT", timestamp: 1234 });
    broadcastAuthEvent("LOGIN");
    unsubscribe();
  });
});
