import { getSocket, onSocketConnect } from "./socket";

/** Must match backend `RFID_SOCKET_EVENT_SCAN` in rfidSocketHub.ts */
export const RFID_EVENT_SCAN = "rfid_scan";
const HEARTBEAT_EVENT_NAME = "heartbeat";
const HEARTBEAT_TIMEOUT = 20000;

let rfidSubscribers = [];
let heartbeatSubscribers = [];
let heartbeatTimer = null;
let heartbeatTimeoutCallback = null;
/** @type {import("socket.io-client").Socket | null} */
let boundRfidSocket = null;
/** @type {import("socket.io-client").Socket | null} */
let boundHeartbeatSocket = null;
let connectUnsubscribe = null;

/**
 * Call when the singleton socket instance is replaced or torn down.
 */
export function resetRfidSocketBindings() {
  if (boundRfidSocket) {
    boundRfidSocket.off(RFID_EVENT_SCAN, handleRfidEvent);
    console.log("[RFID Manager] Detached listeners from socket", boundRfidSocket.id);
  }
  if (boundHeartbeatSocket) {
    boundHeartbeatSocket.off(HEARTBEAT_EVENT_NAME, handleHeartbeatEvent);
  }
  boundRfidSocket = null;
  boundHeartbeatSocket = null;
}

function ensureConnectHook() {
  if (connectUnsubscribe) return;
  connectUnsubscribe = onSocketConnect((socket) => {
    console.log("[RFID Manager] Socket connect hook — rebind listeners", socket?.id);
    if (rfidSubscribers.length > 0) {
      resetRfidSocketBindings();
      attachRfidListener();
    }
    if (heartbeatSubscribers.length > 0) {
      boundHeartbeatSocket = null;
      attachHeartbeatListener();
    }
  });
}

export function subscribeToRFID(callback) {
  if (typeof callback !== "function") {
    return () => {};
  }

  ensureConnectHook();
  rfidSubscribers.push(callback);
  attachRfidListener();

  return () => {
    rfidSubscribers = rfidSubscribers.filter((cb) => cb !== callback);
    if (rfidSubscribers.length === 0) {
      resetRfidSocketBindings();
    }
  };
}

export function subscribeToHeartbeat(callback) {
  if (typeof callback !== "function") {
    return () => {};
  }

  ensureConnectHook();
  heartbeatSubscribers.push(callback);
  attachHeartbeatListener();

  return () => {
    heartbeatSubscribers = heartbeatSubscribers.filter((cb) => cb !== callback);
    if (heartbeatSubscribers.length === 0 && boundHeartbeatSocket) {
      boundHeartbeatSocket.off(HEARTBEAT_EVENT_NAME, handleHeartbeatEvent);
      boundHeartbeatSocket = null;
    }
  };
}

function attachRfidListener() {
  const socket = getSocket();
  if (!socket) {
    console.warn("[RFID Manager] attach skipped — no socket instance");
    return;
  }

  if (boundRfidSocket === socket) {
    return;
  }

  resetRfidSocketBindings();

  const bind = () => {
    if (boundRfidSocket === socket) return;
    resetRfidSocketBindings();
    socket.on(RFID_EVENT_SCAN, handleRfidEvent);
    boundRfidSocket = socket;
    console.log(
      "[RFID Manager] Listening for",
      RFID_EVENT_SCAN,
      "on socket",
      socket.id,
    );
  };

  if (socket.connected) {
    bind();
  } else {
    socket.once("connect", bind);
  }
}

function attachHeartbeatListener() {
  const socket = getSocket();
  if (!socket) return;

  if (boundHeartbeatSocket === socket) return;

  if (boundHeartbeatSocket) {
    boundHeartbeatSocket.off(HEARTBEAT_EVENT_NAME, handleHeartbeatEvent);
  }

  const bind = () => {
    if (boundHeartbeatSocket === socket) return;
    if (boundHeartbeatSocket && boundHeartbeatSocket !== socket) {
      boundHeartbeatSocket.off(HEARTBEAT_EVENT_NAME, handleHeartbeatEvent);
    }
    socket.on(HEARTBEAT_EVENT_NAME, handleHeartbeatEvent);
    boundHeartbeatSocket = socket;
  };

  if (socket.connected) {
    bind();
  } else {
    socket.once("connect", bind);
  }
}

function handleRfidEvent(payload) {
  console.log("LIVE RFID RECEIVED:", payload);
  rfidSubscribers.forEach((callback) => {
    try {
      callback(payload);
    } catch (error) {
      console.error("[RFID Manager] Subscriber error:", error);
    }
  });
}

function handleHeartbeatEvent(data) {
  if (heartbeatTimer) {
    clearTimeout(heartbeatTimer);
  }

  heartbeatSubscribers.forEach((callback) => {
    try {
      callback(data);
    } catch (error) {
      console.error("[RFID Manager] Heartbeat subscriber error:", error);
    }
  });

  if (heartbeatTimeoutCallback) {
    heartbeatTimer = setTimeout(() => {
      console.warn("[RFID Manager] Heartbeat timeout");
      heartbeatTimeoutCallback();
    }, HEARTBEAT_TIMEOUT);
  }
}

export function startHeartbeatMonitor(onTimeout) {
  heartbeatTimeoutCallback = onTimeout;
  if (heartbeatTimer) {
    clearTimeout(heartbeatTimer);
  }
  heartbeatTimer = setTimeout(() => {
    if (heartbeatTimeoutCallback) {
      heartbeatTimeoutCallback();
    }
  }, HEARTBEAT_TIMEOUT);
}

export function stopHeartbeatMonitor() {
  if (heartbeatTimer) {
    clearTimeout(heartbeatTimer);
    heartbeatTimer = null;
  }
  heartbeatTimeoutCallback = null;
}

export function clearAllSubscriptions() {
  rfidSubscribers = [];
  heartbeatSubscribers = [];
  resetRfidSocketBindings();
  if (boundHeartbeatSocket) {
    boundHeartbeatSocket.off(HEARTBEAT_EVENT_NAME, handleHeartbeatEvent);
    boundHeartbeatSocket = null;
  }
  stopHeartbeatMonitor();
}
