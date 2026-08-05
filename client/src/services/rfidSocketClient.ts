import { io, type Socket } from "socket.io-client";

import type { RfidNewLogPayload } from "../types/rfidSocket";

/** Must match backend {@link RFID_SOCKET_EVENT_NEW_LOG} in `src/socket/rfidSocketHub.ts`. */
export const RFID_CLIENT_EVENT_NEW_LOG = "rfid:new-log" as const;

/**
 * Same origin strategy as `api.js`: with no env, use the page origin so Vite (or
 * same-host production) can proxy `/socket.io` to the API.
 */
function getSocketBaseUrl(): string {
  const env = import.meta.env.VITE_API_URL?.trim();
  if (env) {
    try {
      return new URL(
        env,
        typeof window !== "undefined" ? window.location.href : undefined,
      ).origin;
    } catch {
      /* fall through */
    }
  }
  if (typeof window !== "undefined") {
    return window.location.origin;
  }
  return "";
}

export type RfidNewLogHandler = (payload: RfidNewLogPayload) => void;

function rfidFrontendLog(...args: unknown[]): void {
  console.log("[RFID Frontend]", ...args);
}

/**
 * Connects to the backend Socket.IO server with JWT auth and subscribes to `rfid:new-log`.
 * Pass the same JWT the REST client uses (e.g. from {@link useAuth} `token`).
 * Caller must {@link Socket.disconnect} on unmount.
 */
export function createRfidLogsSocket(
  authToken: string,
  onLog: RfidNewLogHandler,
): Socket {
  if (!authToken) {
    throw new Error("RFID live updates require an auth token");
  }

  const url = getSocketBaseUrl();
  rfidFrontendLog("Creating socket connection to:", url || "(default)");

  const socket = io(url || undefined, {
    path: "/socket.io",
    auth: { token: authToken },
    transports: ["websocket", "polling"],
    autoConnect: true,
    reconnection: true,
    reconnectionAttempts: 20,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    timeout: 10000,
    forceNew: false,
  });

  socket.on("connect", () => {
    rfidFrontendLog("✅ Connected", `socketId=${socket.id}`, `url=${url || "(default)"}`);
  });

  socket.on("disconnect", (reason) => {
    rfidFrontendLog("❌ Disconnected", reason);
    if (reason === "io server disconnect") {
      rfidFrontendLog("Server disconnected the socket, attempting reconnect...");
      socket.connect();
    }
  });

  socket.on("connect_error", (err) => {
    rfidFrontendLog("⚠️ connect_error", err.message);
  });

  socket.io.on("reconnect_attempt", (attempt) => {
    rfidFrontendLog("🔄 Reconnect attempt", attempt);
  });

  socket.io.on("reconnect", (attempt) => {
    rfidFrontendLog("✅ Reconnect success", `afterAttempts=${attempt}`);
  });

  socket.io.on("reconnect_failed", () => {
    rfidFrontendLog("❌ Reconnect failed (max attempts reached)");
  });

  socket.io.on("error", (err) => {
    rfidFrontendLog("❌ Socket.IO error:", err);
  });

  socket.on(RFID_CLIENT_EVENT_NEW_LOG, (payload: RfidNewLogPayload) => {
    rfidFrontendLog(
      "📡 RFID event received",
      RFID_CLIENT_EVENT_NEW_LOG,
      payload?.log && typeof payload.log === "object" && "_id" in payload.log
        ? `logId=${String(payload.log._id)}`
        : "",
    );
    onLog(payload);
  });

  return socket;
}

/** Update JWT on an existing socket so reconnects stay authenticated after token refresh. */
export function updateRfidSocketAuth(socket: Socket, authToken: string): void {
  if (!authToken) return;
  socket.auth = { token: authToken };
  if (!socket.connected) {
    socket.connect();
  }
}
