import { io } from "socket.io-client";
import { resetRfidSocketBindings } from "./rfidEventManager";

/**
 * Singleton Socket.IO client — import only from this file.
 * Prefer direct backend URL when VITE_API_BASE_URL / VITE_SOCKET_URL is set (reliable WS).
 */

function getSocketBaseUrl() {
  const socketEnv = import.meta.env.VITE_SOCKET_URL?.trim();
  if (socketEnv) {
    return socketEnv.replace(/\/$/, "");
  }
  const apiBase = import.meta.env.VITE_API_BASE_URL?.trim();
  if (apiBase) {
    return apiBase.replace(/\/$/, "");
  }
  if (typeof window !== "undefined") {
    return window.location.origin;
  }
  return "http://localhost:5001";
}

const SOCKET_URL = getSocketBaseUrl();

let socket = null;
let currentToken = null;
const connectListeners = new Set();

function notifyConnect() {
  connectListeners.forEach((fn) => {
    try {
      fn(socket);
    } catch (err) {
      console.error("[Socket] connect listener error:", err);
    }
  });
}

/**
 * @param {(socket: import('socket.io-client').Socket) => void} fn
 */
export function onSocketConnect(fn) {
  connectListeners.add(fn);
  if (socket?.connected) {
    fn(socket);
  }
  return () => connectListeners.delete(fn);
}

/**
 * Connect with JWT (employee / admin RFID live updates).
 * @param {string} token
 */
export function connectSocket(token) {
  if (!token) {
    console.error("[Socket] Cannot connect: no token");
    return null;
  }

  if (socket?.connected && currentToken === token) {
    console.log("[Socket] Reusing connection:", socket.id, "→", SOCKET_URL);
    return socket;
  }

  if (socket) {
    console.log("[Socket] Replacing socket instance →", SOCKET_URL);
    resetRfidSocketBindings();
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
  }

  currentToken = token;
  console.log("[Socket] Connecting to", SOCKET_URL, "(path /socket.io)");

  socket = io(SOCKET_URL, {
    path: "/socket.io",
    transports: ["websocket", "polling"],
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 8000,
    timeout: 20000,
    autoConnect: true,
    auth: { token },
  });

  socket.on("connect", () => {
    console.log("[Socket] Connected:", socket.id, "→", SOCKET_URL);
    notifyConnect();
  });

  socket.on("disconnect", (reason) => {
    console.log("[Socket] Disconnected:", reason);
  });

  socket.on("connect_error", (error) => {
    console.error("[Socket] connect_error:", error.message);
  });

  socket.io.on("reconnect", (attempt) => {
    console.log("[Socket] Reconnected after attempt", attempt);
    resetRfidSocketBindings();
    notifyConnect();
  });

  return socket;
}

export function disconnectSocket() {
  if (socket) {
    console.log("[Socket] Disconnecting");
    resetRfidSocketBindings();
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
    currentToken = null;
  }
}

export function getSocket() {
  return socket;
}

export function getSocketUrl() {
  return SOCKET_URL;
}

export function getSocketStatus() {
  if (!socket) return "disconnected";
  if (socket.connected) return "connected";
  if (socket.connecting) return "connecting";
  return "disconnected";
}

export function isSocketConnected() {
  return Boolean(socket?.connected);
}

export function updateSocketAuth(token) {
  if (!socket || !token) return;
  socket.auth = { token };
  currentToken = token;
  if (!socket.connected) {
    socket.connect();
  }
}

export default socket;
