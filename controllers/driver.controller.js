import mongoose from "mongoose";

import { ROLES } from "../config/roles.js";
import Booking from "../models/Booking.js";
import Truck from "../models/Truck.js";
import User from "../models/User.js";
import {
  emitLoadingConfirmed,
  emitUnloadingConfirmed,
} from "../src/socket/realtimeEvents.js";

const getBookingId = (req) =>
  req.params?.bookingId || req.params?.id || req.body?.bookingId;

const validateDriverAndBookingId = (req, res) => {
  if (req.user?.role !== ROLES.DRIVER) {
    return {
      error: res.status(403).json({ success: false, message: "Access denied" }),
    };
  }

  const bookingId = getBookingId(req);
  if (!bookingId) {
    return {
      error: res.status(400).json({ success: false, message: "bookingId is required" }),
    };
  }

  if (!mongoose.Types.ObjectId.isValid(bookingId)) {
    return {
      error: res.status(400).json({ success: false, message: "Invalid bookingId" }),
    };
  }

  return { bookingId };
};

export const getAssignedBookings = async (req, res) => {
  try {
    if (req.user?.role !== ROLES.DRIVER) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    const driverId = req.user?.id;
    if (!driverId || !mongoose.Types.ObjectId.isValid(driverId)) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const assignedTrucks = await Truck.find({ driver: driverId }).select("_id");
    const truckIds = assignedTrucks.map((truck) => truck._id);

    const bookings = await Booking.find({ truck: { $in: truckIds } })
      .populate({ path: "customer", select: "name email" })
      .populate({ path: "truck", select: "truckNumber capacity status ownershipType" })
      .sort({ createdAt: -1 });

    const driver = await User.findById(driverId).select("averageRating ratings");

    return res.status(200).json({
      success: true,
      data: {
        driver: {
          averageRating: Number(driver?.averageRating || 0),
          ratingsCount: Array.isArray(driver?.ratings) ? driver.ratings.length : 0,
        },
        bookings,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to fetch assigned bookings",
    });
  }
};

export const confirmLoading = async (req, res) => {
  try {
    const { bookingId, error } = validateDriverAndBookingId(req, res);
    if (error) return error;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    if (booking.loadingConfirmed) {
      return res
        .status(400)
        .json({ success: false, message: "Loading already confirmed" });
    }

    booking.loadingConfirmed = true;
    booking.status = "in-progress";
    await booking.save({ validateBeforeSave: true });

    // Populate booking for real-time event
    const populatedBooking = await Booking.findById(booking._id)
      .populate({ path: "customer", select: "name email" })
      .populate({ path: "truck", select: "truckNumber capacity status ownershipType" });

    // Emit real-time event
    emitLoadingConfirmed(populatedBooking || booking);

    return res.status(200).json({
      success: true,
      message: "Loading confirmed successfully",
      data: populatedBooking || booking,
    });
  } catch (error) {
    if (error?.name === "ValidationError") {
      return res.status(400).json({ success: false, message: error.message });
    }

    if (error?.name === "CastError") {
      return res.status(400).json({ success: false, message: "Invalid bookingId" });
    }

    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to confirm loading",
    });
  }
};

export const confirmUnloading = async (req, res) => {
  try {
    const { bookingId, error } = validateDriverAndBookingId(req, res);
    if (error) return error;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    if (booking.unloadingConfirmed) {
      return res
        .status(400)
        .json({ success: false, message: "Unloading already confirmed" });
    }

    booking.unloadingConfirmed = true;
    booking.status = "completed";
    await booking.save({ validateBeforeSave: true });

    // Populate booking for real-time event
    const populatedBooking = await Booking.findById(booking._id)
      .populate({ path: "customer", select: "name email" })
      .populate({ path: "truck", select: "truckNumber capacity status ownershipType" });

    // Emit real-time event
    emitUnloadingConfirmed(populatedBooking || booking);

    return res.status(200).json({
      success: true,
      message: "Unloading confirmed successfully",
      data: populatedBooking || booking,
    });
  } catch (error) {
    if (error?.name === "ValidationError") {
      return res.status(400).json({ success: false, message: error.message });
    }

    if (error?.name === "CastError") {
      return res.status(400).json({ success: false, message: "Invalid bookingId" });
    }

    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to confirm unloading",
    });
  }
};

export const getDriverReviews = async (req, res) => {
  try {
    if (req.user?.role !== ROLES.DRIVER) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    const driverId = req.user?.id;
    if (!driverId || !mongoose.Types.ObjectId.isValid(driverId)) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    // Find all trucks assigned to this driver
    const assignedTrucks = await Truck.find({ driver: driverId }).select("_id");
    const truckIds = assignedTrucks.map((truck) => truck._id);

    // Find all completed bookings for these trucks that have ratings
    const bookings = await Booking.find({
      truck: { $in: truckIds },
      "customerRating.score": { $exists: true, $ne: null },
    })
      .populate({ path: "customer", select: "name email" })
      .populate({ path: "truck", select: "truckNumber" })
      .sort({ "customerRating.ratedAt": -1 })
      .select("customer truck cargoDetails pickupLocation destination customerRating createdAt");

    // Transform bookings into review format
    const reviews = bookings.map((booking) => ({
      _id: booking._id,
      customerName: booking.customer?.name || "Anonymous",
      rating: booking.customerRating?.score || 0,
      comment: booking.customerRating?.review || "",
      cargoDetails: booking.cargoDetails || "",
      route: {
        from: booking.pickupLocation || "",
        to: booking.destination || "",
      },
      deliveryDate: booking.createdAt,
      createdAt: booking.customerRating?.ratedAt || booking.createdAt,
      verified: booking.unloadingConfirmed || false,
    }));

    return res.status(200).json({
      success: true,
      data: {
        reviews,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to fetch driver reviews",
    });
  }
};
