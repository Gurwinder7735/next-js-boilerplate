import { AUTH_CHANNEL_NAME, AUTH_STORAGE_EVENT_KEY } from "@/constants";

export type AuthSyncEventType = "LOGOUT" | "LOGIN" | "REFRESHED";

export interface AuthSyncMessage {
  type: AuthSyncEventType;
  timestamp: number;
}

export function broadcastAuthEvent(type: AuthSyncEventType): void {
  if (typeof window === "undefined") return;
  const payload: AuthSyncMessage = { type, timestamp: Date.now() };

  if (typeof BroadcastChannel !== "undefined") {
    try {
      const channel = new BroadcastChannel(AUTH_CHANNEL_NAME);
      channel.postMessage(payload);
      channel.close();
    } catch {
      // Fallback to storage event below
    }
  }

  try {
    window.localStorage.setItem(AUTH_STORAGE_EVENT_KEY, JSON.stringify(payload));
    window.localStorage.removeItem(AUTH_STORAGE_EVENT_KEY);
  } catch {
    // Storage may be restricted in private/sandboxed contexts
  }
}

export function subscribeAuthEvents(handler: (message: AuthSyncMessage) => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  let channel: BroadcastChannel | null = null;
  if (typeof BroadcastChannel !== "undefined") {
    try {
      channel = new BroadcastChannel(AUTH_CHANNEL_NAME);
      channel.onmessage = (event: MessageEvent<AuthSyncMessage>) => {
        if (event.data && typeof event.data.type === "string") {
          handler(event.data);
        }
      };
    } catch {
      channel = null;
    }
  }

  const onStorage = (event: StorageEvent) => {
    if (event.key !== AUTH_STORAGE_EVENT_KEY || !event.newValue) return;
    try {
      const parsed = JSON.parse(event.newValue) as AuthSyncMessage;
      if (parsed && typeof parsed.type === "string") {
        handler(parsed);
      }
    } catch {
      // Ignore malformed storage payload
    }
  };

  window.addEventListener("storage", onStorage);

  return () => {
    channel?.close();
    window.removeEventListener("storage", onStorage);
  };
}
