import mongoose from "mongoose";

import Truck, { OWNERSHIP_TYPES, TRUCK_STATUSES, TRUCK_TYPES } from "../models/Truck.js";
import { ROLES } from "../config/roles.js";
import {
  emitTruckCreated,
  emitTruckUpdated,
  emitTruckStatusChanged,
  emitTruckAssigned,
} from "../src/socket/realtimeEvents.js";

const duplicateKeyField = (error) => {
  if (error?.keyPattern && typeof error.keyPattern === "object") {
    return Object.keys(error.keyPattern)[0];
  }
  if (error?.keyValue && typeof error.keyValue === "object") {
    if (Object.prototype.hasOwnProperty.call(error.keyValue, "driver")) return "driver";
    if (Object.prototype.hasOwnProperty.call(error.keyValue, "truckNumber")) {
      return "truckNumber";
    }
  }
  return "";
};

export const createTruck = async (req, res, next) => {
  try {
    if (req.user?.role !== ROLES.ADMIN) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    const { truckNumber, capacity, driver, ownershipType, truckType } = req.body || {};

    if (!truckNumber || !String(truckNumber).trim()) {
      return res.status(400).json({ success: false, message: "truckNumber is required" });
    }

    if (capacity === undefined || capacity === null || Number.isNaN(Number(capacity))) {
      return res.status(400).json({ success: false, message: "capacity must be a valid number" });
    }

    if (!ownershipType) {
      return res.status(400).json({ success: false, message: "ownershipType is required" });
    }

    const normalizedOwnershipType = String(ownershipType).toLowerCase();
    if (!OWNERSHIP_TYPES.includes(normalizedOwnershipType)) {
      return res.status(400).json({
        success: false,
        message: `ownershipType must be one of: ${OWNERSHIP_TYPES.join(", ")}`,
      });
    }

    const payload = {
      truckNumber: String(truckNumber).trim(),
      capacity: Number(capacity),
      ownershipType: normalizedOwnershipType,
    };

    if (truckType) {
      const normalizedTruckType = String(truckType).toLowerCase();
      if (!TRUCK_TYPES.includes(normalizedTruckType)) {
        return res.status(400).json({
          success: false,
          message: `truckType must be one of: ${TRUCK_TYPES.join(", ")}`,
        });
      }
      payload.truckType = normalizedTruckType;
    }

    if (normalizedOwnershipType === "driver") {
      if (!driver || !String(driver).trim()) {
        return res.status(400).json({
          success: false,
          message: "driver is required when ownershipType is driver",
        });
      }
      if (!mongoose.Types.ObjectId.isValid(driver)) {
        return res.status(400).json({
          success: false,
          message: "driver must be a valid MongoDB ObjectId",
        });
      }
      payload.driver = driver;
    } else if (driver && String(driver).trim()) {
      if (!mongoose.Types.ObjectId.isValid(driver)) {
        return res.status(400).json({ success: false, message: "Invalid driver id" });
      }
      payload.driver = driver;
    }

    const duplicateNumber = await Truck.findOne({ truckNumber: payload.truckNumber }).lean();
    if (duplicateNumber) {
      return res.status(409).json({
        success: false,
        message: "A truck with this truck number already exists",
      });
    }

    if (payload.driver) {
      const driverInUse = await Truck.findOne({ driver: payload.driver }).lean();
      if (driverInUse) {
        return res.status(409).json({
          success: false,
          message: "This driver is already assigned to another truck",
        });
      }
    }

    const truck = await Truck.create(payload);

    // Populate driver for real-time event
    const populatedTruck = await Truck.findById(truck._id).populate("driver", "name email");

    // Emit real-time event
    emitTruckCreated(populatedTruck || truck);

    return res.status(201).json({ success: true, data: populatedTruck || truck });
  } catch (error) {
    if (error?.code === 11000) {
      const field = duplicateKeyField(error);
      if (field === "driver") {
        return res.status(409).json({
          success: false,
          message: "This driver is already assigned to another truck",
        });
      }
      return res.status(409).json({
        success: false,
        message: "A truck with this truck number already exists",
      });
    }

    if (error?.name === "ValidationError") {
      return res.status(400).json({ success: false, message: error.message });
    }

    return next(error);
  }
};

export const getAllTrucks = async (req, res, next) => {
  try {
    const trucks = await Truck.find({}).populate("driver", "name email");
    return res.status(200).json({ success: true, data: trucks });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to fetch trucks",
    });
  }
};

export const getAvailableTrucks = async (req, res, next) => {
  try {
    const trucks = await Truck.find({ status: "available" }).populate("driver", "name averageRating");
    return res.status(200).json({ success: true, data: trucks });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to fetch available trucks",
    });
  }
};

export const updateTruckStatus = async (req, res, next) => {
  try {
    const truckId = req.params?.id || req.body?.truckId;
    const rawStatus = req.body?.status;

    if (!truckId) {
      return res.status(400).json({ success: false, message: "truckId is required" });
    }

    if (!rawStatus) {
      return res.status(400).json({ success: false, message: "status is required" });
    }

    const status = String(rawStatus).toLowerCase();
    if (!TRUCK_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed values: ${TRUCK_STATUSES.join(", ")}`,
      });
    }

    // Validate ObjectId early for clearer 400s.
    if (!mongoose.Types.ObjectId.isValid(truckId)) {
      return res.status(400).json({ success: false, message: "Invalid truckId" });
    }

    const updatedTruck = await Truck.findByIdAndUpdate(
      truckId,
      { status },
      { new: true, runValidators: true }
    ).populate("driver", "name email");

    if (!updatedTruck) {
      return res.status(404).json({ success: false, message: "Truck not found" });
    }

    // Emit real-time event
    emitTruckStatusChanged(updatedTruck);

    return res.status(200).json({ success: true, data: updatedTruck });
  } catch (error) {
    if (error?.name === "CastError") {
      return res.status(400).json({ success: false, message: "Invalid truckId" });
    }

    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to update truck status",
    });
  }
};

// Backwards-compatible name used by existing `routes/truck.routes.js`.
export const listTrucks = getAllTrucks;
