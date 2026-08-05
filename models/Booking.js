import mongoose from "mongoose";

const BOOKING_STATUSES = [
  "pending",
  "accepted",
  "rejected",
  "in-progress",
  "in-transit",
  "completed",
];

const bookingSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    truck: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Truck",
      required: true,
    },
    cargoDetails: { type: String, required: true, trim: true },
    pickupLocation: { type: String, required: true, trim: true },
    destination: { type: String, required: true, trim: true },
    reservationDateTime: { type: Date },
    status: {
      type: String,
      enum: BOOKING_STATUSES,
      default: "pending",
    },
    loadingConfirmed: { type: Boolean, default: false },
    unloadingConfirmed: { type: Boolean, default: false },
    customerRating: {
      score: { type: Number, min: 1, max: 5 },
      review: { type: String, trim: true, maxlength: 1000 },
      ratedAt: { type: Date },
    },
  },
  { timestamps: true }
);

const Booking = mongoose.model("Booking", bookingSchema);
export default Booking;
