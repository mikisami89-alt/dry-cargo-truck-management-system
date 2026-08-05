/**
 * Normalizes `rfid_scan` or `rfid:new-log` socket payloads into a single log shape for the UI.
 * @param {unknown} payload
 * @returns {Record<string, unknown> | null}
 */
export function normalizeRfidSocketPayload(payload) {
  if (!payload || typeof payload !== "object") {
    return null;
  }

  const p = /** @type {Record<string, unknown>} */ (payload);

  if (p.log && typeof p.log === "object") {
    const log = /** @type {Record<string, unknown>} */ ({ ...p.log });
    const gateType =
      typeof log.gateType === "string"
        ? log.gateType
        : typeof p.gateType === "string"
          ? p.gateType
          : "entry";
    const displayStatus =
      typeof p.status === "string"
        ? p.status
        : gateType === "exit"
          ? "EXITED"
          : "ENTERED";

    const truckRef = log.truck;
    const truckNumber =
      p.truckId != null
        ? String(p.truckId)
        : truckRef &&
            typeof truckRef === "object" &&
            truckRef !== null &&
            "truckNumber" in truckRef
          ? String(/** @type {{ truckNumber?: unknown }} */ (truckRef).truckNumber)
          : "";

    return {
      ...log,
      gateType,
      displayStatus,
      truck:
        truckRef && typeof truckRef === "object"
          ? truckRef
          : truckNumber
            ? { truckNumber }
            : undefined,
      scannedAt:
        log.scannedAt ||
        log.createdAt ||
        p.timestamp ||
        new Date().toISOString(),
    };
  }

  if (p.truckId != null) {
    const gateType =
      typeof p.gateType === "string"
        ? p.gateType
        : p.status === "EXITED"
          ? "exit"
          : "entry";
    const displayStatus =
      typeof p.status === "string"
        ? p.status
        : gateType === "exit"
          ? "EXITED"
          : "ENTERED";
    const truckId = String(p.truckId);

    return {
      _id: p.id != null ? String(p.id) : `live-${Date.now()}`,
      truckId,
      gateType,
      displayStatus,
      scannedAt: p.timestamp || new Date().toISOString(),
      truck: { truckNumber: truckId },
      source: p.source,
    };
  }

  return null;
}

/**
 * @param {Record<string, unknown>} log
 */
export function getRfidDisplayStatus(log) {
  if (typeof log.displayStatus === "string") {
    return log.displayStatus;
  }
  const gateType = typeof log.gateType === "string" ? log.gateType : "";
  return gateType === "exit" ? "EXITED" : "ENTERED";
}

/**
 * @param {Record<string, unknown>} log
 */
export function getRfidTruckLabel(log) {
  const truck = log.truck;
  if (truck && typeof truck === "object" && truck !== null && "truckNumber" in truck) {
    return String(/** @type {{ truckNumber?: unknown }} */ (truck).truckNumber);
  }
  if (log.truckId != null) {
    return String(log.truckId);
  }
  return "Unknown";
}
