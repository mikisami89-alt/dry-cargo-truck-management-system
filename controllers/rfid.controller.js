import mongoose from "mongoose";

import { ROLES } from "../config/roles.js";
import RFIDLog from "../models/RFIDLog.js";
import { recordRfidGateScan } from "../services/rfid.service.js";

const GATE_TYPES = ["entry", "exit"];

export const scanTruck = async (req, res) => {
  try {
    const role = req.user?.role;
    if (role !== ROLES.ADMIN && role !== ROLES.EMPLOYEE) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    const { truck: truckId, gateType: rawGateType } = req.body || {};

    if (!truckId) {
      return res.status(400).json({ success: false, message: "truck is required" });
    }
    if (!rawGateType) {
      return res.status(400).json({ success: false, message: "gateType is required" });
    }

    if (!mongoose.Types.ObjectId.isValid(truckId)) {
      return res.status(400).json({ success: false, message: "Invalid truck id" });
    }

    const gateType = String(rawGateType).toLowerCase();
    if (!GATE_TYPES.includes(gateType)) {
      return res.status(400).json({
        success: false,
        message: `Invalid gateType. Allowed values: ${GATE_TYPES.join(", ")}`,
      });
    }

    const { log: populatedLog } = await recordRfidGateScan({
      truckId,
      gateType,
      verifiedBy: req.user?.id,
      source: "manual",
    });

    return res.status(201).json({
      success: true,
      message: "RFID scan recorded successfully",
      data: populatedLog,
    });
  } catch (error) {
    if (error?.name === "ValidationError") {
      return res.status(400).json({ success: false, message: error.message });
    }

    if (error?.name === "CastError") {
      return res.status(400).json({ success: false, message: "Invalid request data" });
    }

    if (error?.message === "Truck not found") {
      return res.status(404).json({ success: false, message: "Truck not found" });
    }

    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to record RFID scan",
    });
  }
};

export const getRFIDLogs = async (req, res) => {
  try {
    const role = req.user?.role;
    if (role !== ROLES.ADMIN && role !== ROLES.EMPLOYEE) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    const logs = await RFIDLog.find({})
      .populate({ path: "truck", select: "truckNumber status capacity" })
      .populate({ path: "verifiedBy", select: "name email role" })
      .sort({ scannedAt: -1 });

    return res.status(200).json({ success: true, data: logs });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to fetch RFID logs",
    });
  }
};

// Backward-compatible export used by existing route imports.
export const logRFIDEvent = scanTruck;
