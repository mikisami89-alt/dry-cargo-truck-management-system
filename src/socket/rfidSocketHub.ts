import type { Server } from "socket.io";

import { ROLES } from "../../config/roles.js";

export const RFID_OPERATORS_ROOM = "rfid:operators";

/** Live scan event — must match frontend `RFID_EVENT_SCAN`. */
export const RFID_SOCKET_EVENT_SCAN = "rfid_scan" as const;

/** Legacy event — full MongoDB log payload. */
export const RFID_SOCKET_EVENT_NEW_LOG = "rfid:new-log" as const;

let io: Server | null = null;

export function registerRfidSocketIo(server: Server): void {
  io = server;
}

export function getRfidSocketIo(): Server | null {
  return io;
}

export function unregisterRfidSocketIo(): void {
  io = null;
}

export type RfidGateEventLabel = "ENTRY" | "EXIT";
export type RfidDisplayStatus = "ENTERED" | "EXITED";

export interface RfidLiveScanPayload {
  id?: string;
  truckId: string;
  status: RfidDisplayStatus;
  gateType: "entry" | "exit";
  event?: RfidGateEventLabel;
  source: "manual" | "proteus_serial";
  timestamp: string;
  log?: Record<string, unknown>;
}

export interface RfidNewLogPayload {
  truckId: string;
  event: RfidGateEventLabel;
  gateType: "entry" | "exit";
  source: "manual" | "proteus_serial";
  timestamp: string;
  status?: RfidDisplayStatus;
  log: Record<string, unknown>;
}

function buildScanPayload(
  payload: RfidNewLogPayload | RfidLiveScanPayload,
): RfidLiveScanPayload {
  const status =
    payload.status ||
    (payload.gateType === "entry" ? "ENTERED" : "EXITED");
  const logId =
    payload.log &&
    typeof payload.log === "object" &&
    "_id" in payload.log &&
    payload.log._id != null
      ? String(payload.log._id)
      : undefined;

  return {
    id: logId ?? `scan-${Date.now()}`,
    truckId: payload.truckId,
    status,
    gateType: payload.gateType,
    event:
      payload.event ??
      (payload.gateType === "entry" ? "ENTRY" : "EXIT"),
    source: payload.source,
    timestamp: payload.timestamp ?? new Date().toISOString(),
    log: payload.log,
  };
}

function isOperatorRole(role: string | undefined): boolean {
  return role === ROLES.EMPLOYEE || role === ROLES.ADMIN;
}

/**
 * Broadcasts live RFID scan to employee/admin clients.
 * Uses role-based delivery so events are not lost if room join is delayed.
 */
export async function emitRfidLiveUpdate(
  payload: RfidNewLogPayload | RfidLiveScanPayload,
): Promise<void> {
  if (!io) {
    console.warn("[RFID Socket] emit skipped: Socket.IO not initialized");
    return;
  }

  const scan = buildScanPayload(payload);
  const legacyPayload = {
    ...payload,
    status: scan.status,
    log:
      scan.log ??
      (typeof payload === "object" && "log" in payload ? payload.log : {}),
  } as RfidNewLogPayload;

  let operatorEmitCount = 0;

  for (const [, socket] of io.sockets.sockets) {
    const data = socket.data as { role?: string };
    if (!isOperatorRole(data.role)) {
      continue;
    }
    socket.emit(RFID_SOCKET_EVENT_SCAN, scan);
    socket.emit(RFID_SOCKET_EVENT_NEW_LOG, legacyPayload);
    operatorEmitCount += 1;
  }

  let roomCount = 0;
  try {
    const roomSockets = await io.in(RFID_OPERATORS_ROOM).fetchSockets();
    roomCount = roomSockets.length;
  } catch {
    roomCount = -1;
  }

  const totalClients =
    io.engine?.clientsCount ?? io.sockets?.sockets?.size ?? 0;

  console.log("[SOCKET EMITTED]", {
    event: RFID_SOCKET_EVENT_SCAN,
    truckId: scan.truckId,
    status: scan.status,
    gateType: scan.gateType,
    operatorSockets: operatorEmitCount,
    roomMembers: roomCount,
    totalClients,
  });
}

/** @deprecated Use {@link emitRfidLiveUpdate} */
export function emitRfidNewLog(payload: RfidNewLogPayload): void {
  void emitRfidLiveUpdate(payload);
}
