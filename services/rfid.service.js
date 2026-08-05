import RFIDLog from "../models/RFIDLog.js";
import Truck from "../models/Truck.js";
import { emitRfidLiveUpdate } from "../src/socket/rfidSocketHub.ts";

const GATE_TYPES = ["entry", "exit"];

const RFID_SOURCES = ["manual", "proteus_serial"];

const PROTEUS_TRUCK_NUMBERS = [
  "TRUCK_101",
  "TRUCK_102",
  "TRUCK_103",
  "TRUCK_104",
  "TRUCK_105",
  "TRUCK_106",
  "TRUCK_107",
  "TRUCK_108",
  "TRUCK_109",
];

/**
 * Ensures TRUCK_101–TRUCK_109 exist for Proteus serial scans.
 */
export async function ensureTruckByNumber(truckNumber) {
  const tag = String(truckNumber).trim().toUpperCase();
  let truck = await Truck.findOne({ truckNumber: tag });
  if (!truck) {
    truck = await Truck.create({
      truckNumber: tag,
      capacity: 20,
      ownershipType: "company",
      truckType: "flatbed",
      status: "available",
    });
    console.log(`[RFID] Auto-created fleet unit ${tag}`);
  }
  return truck;
}

/**
 * Record gate scan by Proteus tag (TRUCK_101, etc.).
 */
export async function recordRfidGateScanByTruckNumber(
  truckNumber,
  gateType,
  options = {},
) {
  const truck = await ensureTruckByNumber(truckNumber);
  return recordRfidGateScan({
    truckId: String(truck._id),
    gateType,
    verifiedBy: options.verifiedBy,
    source: options.source ?? "proteus_serial",
    displayStatus: options.displayStatus,
  });
}

function toPlainDocument(doc) {
  if (!doc) {
    return {};
  }
  if (typeof doc.toObject === "function") {
    return doc.toObject();
  }
  if (typeof doc.toJSON === "function") {
    return doc.toJSON();
  }
  return doc;
}

/**
 * Persists an RFID gate event and updates truck status (same rules as HTTP manual scan).
 * @param {object} params
 * @param {string} params.truckId - MongoDB ObjectId string
 * @param {"entry"|"exit"} params.gateType
 * @param {string} [params.verifiedBy] - User ObjectId when employee/admin scans
 * @param {"manual"|"proteus_serial"} [params.source]
 * @returns {Promise<{ truck: import("mongoose").Document, log: import("mongoose").Document }>}
 */
export async function recordRfidGateScan({
  truckId,
  gateType,
  verifiedBy,
  source = "manual",
  displayStatus,
}) {
  const gt = String(gateType).toLowerCase();
  if (!GATE_TYPES.includes(gt)) {
    throw new Error(`Invalid gateType. Allowed values: ${GATE_TYPES.join(", ")}`);
  }

  const src = String(source || "manual").toLowerCase();
  if (!RFID_SOURCES.includes(src)) {
    throw new Error(`Invalid source. Allowed values: ${RFID_SOURCES.join(", ")}`);
  }

  const truck = await Truck.findById(truckId);
  if (!truck) {
    throw new Error("Truck not found");
  }

  const nextStatus = gt === "exit" ? "in-transit" : "available";
  truck.status = nextStatus;
  await truck.save({ validateBeforeSave: true });

  const logPayload = {
    truck: truck._id,
    gateType: gt,
    source: src,
  };
  if (verifiedBy) {
    logPayload.verifiedBy = verifiedBy;
  }

  const log = await RFIDLog.create(logPayload);

  const populatedLog = await RFIDLog.findById(log._id)
    .populate({ path: "truck", select: "truckNumber status capacity" })
    .populate({ path: "verifiedBy", select: "name email role" });

  const plainLog = JSON.parse(
    JSON.stringify(toPlainDocument(populatedLog || log)),
  );
  const truckFromLog = plainLog.truck;
  const truckNumber =
    (truckFromLog &&
      typeof truckFromLog === "object" &&
      truckFromLog.truckNumber) ||
    truck.truckNumber;

  const statusLabel =
    displayStatus ||
    (gt === "entry" ? "ENTERED" : "EXITED");

  try {
    await emitRfidLiveUpdate({
      truckId: String(truckNumber),
      status: statusLabel,
      gateType: gt,
      event: gt === "entry" ? "ENTRY" : "EXIT",
      source: src,
      timestamp: new Date().toISOString(),
      log: plainLog,
    });
    console.log("[SOCKET EMITTED]", {
      truckId: truckNumber,
      status: statusLabel,
      gateType: gt,
    });
  } catch (broadcastErr) {
    console.error(
      "[RFID Socket] Failed to broadcast live update:",
      broadcastErr?.message ?? broadcastErr,
    );
  }

  return { truck, log: populatedLog || log };
}

export const rfidService = {
  recordRfidGateScan,
  recordRfidGateScanByTruckNumber,
  ensureTruckByNumber,
  PROTEUS_TRUCK_NUMBERS,
};
