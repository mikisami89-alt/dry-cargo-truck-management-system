import { Router } from "express";
import {
  acceptBooking,
  createBooking,
  getAllBookings,
  getMyBookings,
  trackBooking,
  updateBookingStatus,
} from "../controllers/booking.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import { ROLES } from "../config/roles.js";

const router = Router();

router.use(protect);

// Customer creates booking
router.post("/", authorizeRoles(ROLES.CUSTOMER), createBooking);

// Admin/employee can view all bookings
router.get("/", authorizeRoles(ROLES.ADMIN, ROLES.EMPLOYEE), getAllBookings);

// Customer can view only their bookings
router.get("/my", authorizeRoles(ROLES.CUSTOMER), getMyBookings);

// Customer can track booking progress
router.get("/:id/track", authorizeRoles(ROLES.CUSTOMER), trackBooking);

// Admin/employee can accept bookings
router.put("/:id/accept", authorizeRoles(ROLES.ADMIN, ROLES.EMPLOYEE), acceptBooking);

// Admin/employee can update booking lifecycle status
router.put(
  "/:id/status",
  authorizeRoles(ROLES.ADMIN, ROLES.EMPLOYEE),
  updateBookingStatus
);

export default router;
