import { API_BASE } from "@/lib/api/client";

export type DispatchEventType =
  | "package.scanned"
  | "package.created"
  | "system.reset";

export interface DispatchEvent {
  type: DispatchEventType;
  payload: {
    voucherId?: string;
    driverId?: number | null;
  };
}

type Listener = (event: DispatchEvent) => void;

function wsUrl(): string {
  // Derive ws(s):// from the current page origin + /ws path.
  // In Docker, nginx proxies /ws to the backend.
  if (typeof window === "undefined") return "";

  const proto = window.location.protocol === "https:" ? "wss:" : "ws:";

  // If API_BASE is an absolute URL (local dev pointing at :3000), use its host.
  // Otherwise use the current origin (nginx setup).
  try {
    if (API_BASE.startsWith("http")) {
      const u = new URL(API_BASE);
      const p = u.protocol === "https:" ? "wss:" : "ws:";
      return `${p}//${u.host}/ws`;
    }
  } catch {
    // fall through to origin
  }

  return `${proto}//${window.location.host}/ws`;
}

class DispatchSocket {
  private ws: WebSocket | null = null;
  private listeners = new Set<Listener>();
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;

  connect(): void {
    if (this.ws || typeof window === "undefined") return;

    const url = wsUrl();
    if (!url) return;

    this.ws = new WebSocket(url);

    this.ws.onmessage = (e) => {
      try {
        const event = JSON.parse(e.data) as DispatchEvent;
        this.listeners.forEach((l) => l(event));
      } catch {
        // ignore non-JSON frames
      }
    };

    this.ws.onclose = () => {
      this.ws = null;
      this.scheduleReconnect();
    };

    this.ws.onerror = () => {
      this.ws?.close();
    };
  }

  private scheduleReconnect(): void {
    if (this.reconnectTimer) return;

    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connect();
    }, 3000);
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    this.connect();

    return () => {
      this.listeners.delete(listener);
    };
  }
}

export const dispatchSocket = new DispatchSocket();