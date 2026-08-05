import mongoose from "mongoose";

import { ROLES } from "../config/roles.js";
import Booking from "../models/Booking.js";
import Truck from "../models/Truck.js";
import User from "../models/User.js";
import { emitReviewSubmitted, emitRatingUpdated } from "../src/socket/realtimeEvents.js";

export const rateDriver = async (req, res) => {
  try {
    if (req.user?.role !== ROLES.CUSTOMER) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    const bookingId = req.params?.bookingId || req.body?.bookingId;
    const rawRating = req.body?.rating;
    const rawReview = req.body?.review;

    if (!bookingId) {
      return res.status(400).json({ success: false, message: "bookingId is required" });
    }
    if (rawRating === undefined || rawRating === null) {
      return res.status(400).json({ success: false, message: "rating is required" });
    }

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({ success: false, message: "Invalid bookingId" });
    }

    const rating = Number(rawRating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: "rating must be an integer between 1 and 5",
      });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    if (String(booking.customer) !== String(req.user?.id)) {
      return res.status(403).json({
        success: false,
        message: "You can only rate drivers for your own bookings",
      });
    }

    if (booking.status !== "completed") {
      return res.status(400).json({
        success: false,
        message: "Driver can only be rated after booking is completed",
      });
    }
    if (booking.customerRating?.score) {
      return res.status(409).json({
        success: false,
        message: "Driver has already been rated for this booking",
      });
    }

    const review = typeof rawReview === "string" ? rawReview.trim() : "";
    if (review.length > 1000) {
      return res.status(400).json({
        success: false,
        message: "review cannot exceed 1000 characters",
      });
    }

    const truck = await Truck.findById(booking.truck);
    if (!truck) {
      return res.status(404).json({ success: false, message: "Truck not found" });
    }
    if (!truck.driver) {
      return res.status(400).json({ success: false, message: "No driver assigned to truck" });
    }

    const driver = await User.findById(truck.driver);
    if (!driver) {
      return res.status(404).json({ success: false, message: "Driver not found" });
    }
    if (driver.role !== ROLES.DRIVER) {
      return res.status(400).json({ success: false, message: "Assigned user is not a driver" });
    }

    const currentRatings = Array.isArray(driver.ratings) ? driver.ratings : [];
    currentRatings.push(rating);
    driver.ratings = currentRatings;

    const total = currentRatings.reduce((sum, value) => sum + Number(value || 0), 0);
    driver.averageRating = Number((total / currentRatings.length).toFixed(2));

    await driver.save({ validateBeforeSave: true });

    booking.customerRating = {
      score: rating,
      review: review || undefined,
      ratedAt: new Date(),
    };
    await booking.save({ validateBeforeSave: true });

    // Populate booking for real-time event
    const populatedBooking = await Booking.findById(booking._id)
      .populate({ path: "customer", select: "name email" })
      .populate({ path: "truck", select: "truckNumber" });

    // Emit real-time events
    emitReviewSubmitted(
      {
        bookingId: booking._id,
        driverId: driver._id,
        rating,
        review,
        customerName: populatedBooking?.customer?.name,
      },
      populatedBooking
    );

    emitRatingUpdated(
      {
        rating,
        averageRating: driver.averageRating,
        ratingsCount: driver.ratings.length,
      },
      driver
    );

    return res.status(200).json({
      success: true,
      message: "Driver rated successfully",
      data: {
        bookingId: booking._id,
        driverId: driver._id,
        rating,
        review,
        averageRating: driver.averageRating,
        ratingsCount: driver.ratings.length,
      },
    });
  } catch (error) {
    if (error?.name === "ValidationError") {
      return res.status(400).json({ success: false, message: error.message });
    }

    if (error?.name === "CastError") {
      return res.status(400).json({ success: false, message: "Invalid request data" });
    }

    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to rate driver",
    });
  }
};
