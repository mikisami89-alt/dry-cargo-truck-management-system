import mongoose from "mongoose";

import { ROLES } from "../config/roles.js";
import User from "../models/User.js";
import Truck from "../models/Truck.js";
import Booking from "../models/Booking.js";
import {
  emitDriverCreated,
  emitEmployeeCreated,
} from "../src/socket/realtimeEvents.js";

const assertAdmin = (req, res) => {
  if (req.user?.role !== ROLES.ADMIN) {
    res.status(403).json({ success: false, message: "Access denied" });
    return false;
  }
  return true;
};

const createStaffUser = async (req, res, expectedRole) => {
  try {
    if (!assertAdmin(req, res)) return;

    const { name, email, password, role: bodyRole } = req.body || {};

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "name, email, and password are required",
      });
    }

    if (bodyRole !== undefined && String(bodyRole).toLowerCase() !== expectedRole) {
      return res.status(400).json({
        success: false,
        message: `role must be "${expectedRole}" for this action`,
      });
    }

    const existingUser = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (existingUser) {
      return res.status(409).json({ success: false, message: "User with this email already exists" });
    }

    const user = await User.create({
      name: String(name).trim(),
      fullName: String(name).trim(),
      email: String(email).toLowerCase().trim(),
      password,
      role: expectedRole,
      createdByAdmin: true,
      status: "active",
    });

    const userData = {
      id: user._id,
      name: user.name,
      fullName: user.fullName || user.name,
      email: user.email,
      role: user.role,
      createdByAdmin: user.createdByAdmin,
      status: user.status,
      createdAt: user.createdAt,
    };

    // Emit real-time event
    if (expectedRole === ROLES.DRIVER) {
      emitDriverCreated(userData);
    } else if (expectedRole === ROLES.EMPLOYEE) {
      emitEmployeeCreated(userData);
    }

    return res.status(201).json({
      success: true,
      message: "User created successfully",
      data: userData,
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ success: false, message: "User with this email already exists" });
    }
    if (error?.name === "ValidationError") {
      return res.status(400).json({ success: false, message: error.message });
    }
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to create user",
    });
  }
};

export const createEmployee = (req, res) => createStaffUser(req, res, ROLES.EMPLOYEE);

export const createDriver = (req, res) => createStaffUser(req, res, ROLES.DRIVER);

export const getAllUsers = async (req, res) => {
  try {
    if (!assertAdmin(req, res)) return;

    const users = await User.find({})
      .select("-password")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({ success: true, data: users });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to fetch users",
    });
  }
};

export const deleteUser = async (req, res) => {
  try {
    if (!assertAdmin(req, res)) return;

    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ success: false, message: "User id is required" });
    }
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid user id" });
    }

    if (String(req.user?.id) === String(id)) {
      return res.status(400).json({ success: false, message: "You cannot delete your own account" });
    }

    const userToDelete = await User.findById(id);
    if (!userToDelete) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (userToDelete.role === ROLES.DRIVER) {
      const assignedTruck = await Truck.findOne({ driver: id });
      if (assignedTruck) {
        const activeStatuses = ["booked", "in-transit", "in-yard"];
        if (activeStatuses.includes(assignedTruck.status)) {
          return res.status(400).json({
            success: false,
            message: "Cannot delete driver because active operations exist"
          });
        }

        const activeBookings = await Booking.findOne({
          truck: assignedTruck._id,
          status: { $in: ["pending", "accepted", "in-progress"] }
        });

        if (activeBookings) {
          return res.status(400).json({
            success: false,
            message: "Cannot delete driver because active operations exist"
          });
        }

        assignedTruck.driver = undefined;
        await assignedTruck.save({ validateBeforeSave: false });
      }
    }

    const deleted = await User.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "User deleted successfully",
      data: { id: deleted._id },
    });
  } catch (error) {
    if (error?.name === "CastError") {
      return res.status(400).json({ success: false, message: "Invalid user id" });
    }
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to delete user",
    });
  }
};
