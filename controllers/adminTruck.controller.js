import mongoose from "mongoose";

import { ROLES } from "../config/roles.js";
import Truck from "../models/Truck.js";
import User from "../models/User.js";
import Booking from "../models/Booking.js";
import { emitTruckAssigned } from "../src/socket/realtimeEvents.js";

export const assignDriverToTruck = async (req, res, next) => {
  try {
    if (req.user?.role !== ROLES.ADMIN) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    const { truckId } = req.params;
    const { driverId } = req.body || {};

    if (!driverId) {
      return res.status(400).json({ success: false, message: "driverId is required" });
    }

    if (!mongoose.Types.ObjectId.isValid(truckId)) {
      return res.status(400).json({ success: false, message: "Invalid truckId" });
    }
    if (!mongoose.Types.ObjectId.isValid(driverId)) {
      return res.status(400).json({ success: false, message: "Invalid driverId" });
    }

    const driver = await User.findById(driverId).select("role");
    if (!driver) {
      return res.status(404).json({ success: false, message: "Driver not found" });
    }
    if (driver.role !== ROLES.DRIVER) {
      return res.status(400).json({ success: false, message: "User is not a driver" });
    }

    const truck = await Truck.findById(truckId);
    if (!truck) {
      return res.status(404).json({ success: false, message: "Truck not found" });
    }

    if (String(truck.driver) === String(driverId)) {
      const unchanged = await Truck.findById(truckId).populate({
        path: "driver",
        select: "name email role",
      });
      return res.status(200).json({ success: true, data: unchanged });
    }

    const otherTruckWithDriver = await Truck.findOne({
      driver: driverId,
      _id: { $ne: truckId },
    }).lean();
    if (otherTruckWithDriver) {
      return res.status(409).json({
        success: false,
        message: "This driver is already assigned to another truck",
        code: "DRIVER_ALREADY_ASSIGNED",
      });
    }

    truck.driver = driverId;
    await truck.save({ validateBeforeSave: true });

    const updated = await Truck.findById(truck._id).populate({
      path: "driver",
      select: "name email role",
    });

    // Emit real-time event
    emitTruckAssigned(updated, updated.driver);

    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This driver is already assigned to another truck",
        code: "DRIVER_ALREADY_ASSIGNED",
      });
    }
    if (error?.name === "ValidationError") {
      return res.status(400).json({ success: false, message: error.message });
    }
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to assign driver",
    });
  }
};

export const deleteTruck = async (req, res) => {
  try {
    if (req.user?.role !== ROLES.ADMIN) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    const { id } = req.params;
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid truck id" });
    }

    const truck = await Truck.findById(id);
    if (!truck) {
      return res.status(404).json({ success: false, message: "Truck not found" });
    }

    const activeStatuses = ["booked", "in-transit", "in-yard"];
    if (activeStatuses.includes(truck.status)) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete truck because active operations exist"
      });
    }

    const activeBookings = await Booking.findOne({
      truck: id,
      status: { $in: ["pending", "accepted", "in-progress"] }
    });

    if (activeBookings) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete truck because active operations exist"
      });
    }

    await Truck.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Truck deleted successfully",
      data: { id }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to delete truck",
    });
  }
};
