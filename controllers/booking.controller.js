import mongoose from "mongoose";

import Booking from "../models/Booking.js";
import Truck from "../models/Truck.js";
import { ROLES } from "../config/roles.js";
import {
  emitBookingCreated,
  emitBookingAccepted,
  emitBookingStatusChanged,
} from "../src/socket/realtimeEvents.js";

const BOOKING_STATUSES = [
  "pending",
  "accepted",
  "rejected",
  "in-progress",
  "in-transit",
  "completed",
];

export const createBooking = async (req, res) => {
  try {
    if (req.user?.role !== ROLES.CUSTOMER) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    const { truck, cargoDetails, pickupLocation, destination, reservationDateTime } = req.body || {};

    if (!truck) {
      return res.status(400).json({ success: false, message: "truck is required" });
    }
    if (!cargoDetails) {
      return res
        .status(400)
        .json({ success: false, message: "cargoDetails is required" });
    }
    if (!pickupLocation) {
      return res
        .status(400)
        .json({ success: false, message: "pickupLocation is required" });
    }
    if (!destination) {
      return res
        .status(400)
        .json({ success: false, message: "destination is required" });
    }

    // Validate reservation datetime is in the future
    if (reservationDateTime) {
      const reservationDate = new Date(reservationDateTime);
      const now = new Date();

      if (isNaN(reservationDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid reservation date/time format"
        });
      }

      if (reservationDate <= now) {
        return res.status(400).json({
          success: false,
          message: "Reservation time cannot be in the past. Please select a future date and time."
        });
      }
    }

    if (!mongoose.Types.ObjectId.isValid(truck)) {
      return res.status(400).json({ success: false, message: "Invalid truck id" });
    }

    const customerId = req.user?.id;
    if (!customerId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    // Ensure truck exists (and keep reference integrity).
    const truckDoc = await Truck.findById(truck);
    if (!truckDoc) {
      return res.status(404).json({ success: false, message: "Truck not found" });
    }

    const booking = await Booking.create({
      customer: customerId,
      truck,
      cargoDetails,
      pickupLocation,
      destination,
      reservationDateTime: reservationDateTime ? new Date(reservationDateTime) : undefined,
      status: "pending",
    });

    const populated = await Booking.findById(booking._id).populate([
      { path: "customer", select: "name email role" },
      { path: "truck", select: "truckNumber capacity status" },
    ]);

    // Emit real-time event
    emitBookingCreated(populated || booking);

    return res.status(201).json({ success: true, data: populated || booking });
  } catch (error) {
    if (error?.name === "ValidationError") {
      return res.status(400).json({ success: false, message: error.message });
    }

    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to create booking",
    });
  }
};

export const getAllBookings = async (req, res) => {
  try {
    const role = req.user?.role;
    if (role !== ROLES.ADMIN && role !== ROLES.EMPLOYEE) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    const bookings = await Booking.find({})
      .populate({ path: "customer", select: "name email role" })
      .populate({ path: "truck", select: "truckNumber capacity status" })
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, data: bookings });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to fetch bookings",
    });
  }
};

export const getMyBookings = async (req, res) => {
  try {
    if (req.user?.role !== ROLES.CUSTOMER) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    const customerId = req.user?.id;
    if (!customerId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const bookings = await Booking.find({ customer: customerId })
      .populate({ path: "truck", select: "truckNumber capacity status" })
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, data: bookings });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to fetch your bookings",
    });
  }
};

export const trackBooking = async (req, res) => {
  try {
    if (req.user?.role !== ROLES.CUSTOMER) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    const bookingId = req.params?.id;
    if (!bookingId) {
      return res.status(400).json({ success: false, message: "bookingId is required" });
    }

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({ success: false, message: "Invalid bookingId" });
    }

    const customerId = req.user?.id;
    if (!customerId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const booking = await Booking.findById(bookingId).populate({
      path: "truck",
      select: "truckNumber capacity status driver",
    });

    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    if (String(booking.customer) !== String(customerId)) {
      return res.status(403).json({
        success: false,
        message: "You can only track your own bookings",
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        bookingId: booking._id,
        status: booking.status,
        truck: booking.truck,
        loadingConfirmed: booking.loadingConfirmed,
        unloadingConfirmed: booking.unloadingConfirmed,
      },
    });
  } catch (error) {
    if (error?.name === "CastError") {
      return res.status(400).json({ success: false, message: "Invalid bookingId" });
    }

    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to track booking",
    });
  }
};

export const acceptBooking = async (req, res) => {
  try {
    const role = req.user?.role;
    if (role !== ROLES.ADMIN && role !== ROLES.EMPLOYEE) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    const bookingId = req.params?.id || req.body?.bookingId;
    if (!bookingId) {
      return res.status(400).json({ success: false, message: "bookingId is required" });
    }

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({ success: false, message: "Invalid bookingId" });
    }

    const booking = await Booking.findById(bookingId).populate("truck");
    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    // Update booking status.
    if (!BOOKING_STATUSES.includes("accepted")) {
      // Defensive: should never happen.
      return res.status(500).json({ success: false, message: "Invalid booking config" });
    }

    booking.status = "accepted";
    await booking.save({ validateBeforeSave: true });

    // Update truck status to booked.
    if (booking.truck?._id) {
      await Truck.findByIdAndUpdate(
        booking.truck._id,
        { status: "booked" },
        { new: true, runValidators: true }
      );
    } else if (booking.truck) {
      await Truck.findByIdAndUpdate(
        booking.truck,
        { status: "booked" },
        { new: true, runValidators: true }
      );
    }

    // Populate booking for real-time event
    const populatedBooking = await Booking.findById(booking._id)
      .populate({ path: "customer", select: "name email role" })
      .populate({ path: "truck", select: "truckNumber capacity status" });

    // Emit real-time event
    emitBookingAccepted(populatedBooking || booking);

    return res.status(200).json({ success: true, data: populatedBooking || booking });
  } catch (error) {
    if (error?.name === "ValidationError") {
      return res.status(400).json({ success: false, message: error.message });
    }

    if (error?.name === "CastError") {
      return res.status(400).json({ success: false, message: "Invalid bookingId" });
    }

    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to accept booking",
    });
  }
};

export const updateBookingStatus = async (req, res) => {
  try {
    const role = req.user?.role;
    if (role !== ROLES.ADMIN && role !== ROLES.EMPLOYEE) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    const bookingId = req.params?.id || req.body?.bookingId;
    const rawStatus = req.body?.status;

    if (!bookingId) {
      return res.status(400).json({ success: false, message: "bookingId is required" });
    }
    if (!rawStatus) {
      return res.status(400).json({ success: false, message: "status is required" });
    }

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({ success: false, message: "Invalid bookingId" });
    }

    const status = String(rawStatus).toLowerCase();
    const allowed = ["in-progress", "in-transit", "completed"];
    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed values: ${allowed.join(", ")}`,
      });
    }

    const updated = await Booking.findByIdAndUpdate(
      bookingId,
      { status },
      { new: true, runValidators: true }
    ).populate({ path: "customer", select: "name email role" })
      .populate({ path: "truck", select: "truckNumber capacity status" });

    if (!updated) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    // Emit real-time event
    emitBookingStatusChanged(updated);

    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    if (error?.name === "ValidationError") {
      return res.status(400).json({ success: false, message: error.message });
    }

    if (error?.name === "CastError") {
      return res.status(400).json({ success: false, message: "Invalid bookingId" });
    }

    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to update booking status",
    });
  }
};

// Backwards-compatible name used by existing `routes/booking.routes.js`.
export const listBookings = getAllBookings;
