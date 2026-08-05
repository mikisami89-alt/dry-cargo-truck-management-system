import { recordRfidGateScanByTruckNumber } from "../../services/rfid.service.js";
import { extractSupportedTruckTag } from "./rfidSerialParser.js";
import { resolveToggleFromTag } from "./truckStateMemory.js";

const COOLDOWN_MS = 1500;

const lastAcceptedScanAt = new Map<string, number>();

let serialLineChain: Promise<void> = Promise.resolve();

function enqueueSerialWork(fn: () => Promise<void>): Promise<void> {
  const run = serialLineChain.then(fn);
  serialLineChain = run.catch(() => {
    /* errors logged inside fn */
  });
  return run;
}

async function processSerialRfidLineInternal(rawLine: string): Promise<void> {
  const trimmed = rawLine.replace(/\r$/, "").trim();
  if (!trimmed.length) {
    return;
  }

  const tag = extractSupportedTruckTag(trimmed);
  if (!tag) {
    console.log(`[RFID Serial] Ignored (no TRUCK_101–109 tag): ${trimmed}`);
    return;
  }

  console.log("[RFID RECEIVED]", tag);

  const now = Date.now();
  const lastAt = lastAcceptedScanAt.get(tag);
  if (lastAt !== undefined && now - lastAt < COOLDOWN_MS) {
    console.log("[RFID Serial] Duplicate scan ignored (cooldown):", tag);
    return;
  }

  const resolved = resolveToggleFromTag(tag);
  if (!resolved) {
    console.log("[RFID Serial] Unsupported truck tag:", tag);
    return;
  }

  const { truckId, status, gateType } = resolved;
  console.log("[RFID STATUS]", { truckId, status, gateType });

  try {
    await recordRfidGateScanByTruckNumber(truckId, gateType, {
      source: "proteus_serial",
      displayStatus: status,
    });
    lastAcceptedScanAt.set(tag, now);
    console.log("[RFID Serial] Log saved and socket emitted:", truckId, status);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[RFID Serial] Failed to persist scan:", message);
  }
}

/**
 * Each TRUCK_10x line from COM11 toggles ENTERED / EXITED and persists to MongoDB + Socket.IO.
 */
export function processSerialRfidLine(rawLine: string): Promise<void> {
  return enqueueSerialWork(() => processSerialRfidLineInternal(rawLine));
}
