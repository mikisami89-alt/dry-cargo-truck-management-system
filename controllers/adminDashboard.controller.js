import { ROLES } from "../config/roles.js";
import Booking from "../models/Booking.js";
import RFIDLog from "../models/RFIDLog.js";
import Truck from "../models/Truck.js";
import User from "../models/User.js";

export const getDashboardStats = async (req, res) => {
  try {
    if (req.user?.role !== ROLES.ADMIN) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    const [
      totalTrucks,
      availableTrucks,
      bookedTrucks,
      inTransitTrucks,
      totalBookings,
      pendingBookings,
      acceptedBookings,
      completedBookings,
      totalDrivers,
      totalCustomers,
      totalEmployees,
      totalRFIDLogs,
    ] = await Promise.all([
      Truck.countDocuments(),
      Truck.countDocuments({ status: "available" }),
      Truck.countDocuments({ status: "booked" }),
      Truck.countDocuments({ status: "in-transit" }),
      Booking.countDocuments(),
      Booking.countDocuments({ status: "pending" }),
      Booking.countDocuments({ status: "accepted" }),
      Booking.countDocuments({ status: "completed" }),
      User.countDocuments({ role: ROLES.DRIVER }),
      User.countDocuments({ role: ROLES.CUSTOMER }),
      User.countDocuments({ role: ROLES.EMPLOYEE }),
      RFIDLog.countDocuments(),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        totalTrucks,
        availableTrucks,
        bookedTrucks,
        inTransitTrucks,
        totalBookings,
        pendingBookings,
        acceptedBookings,
        completedBookings,
        totalDrivers,
        totalCustomers,
        totalEmployees,
        totalRFIDLogs,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to load dashboard stats",
    });
  }
};

export const getRecentBookings = async (req, res) => {
  try {
    if (req.user?.role !== ROLES.ADMIN) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    const bookings = await Booking.find({})
      .sort({ createdAt: -1 })
      .limit(5)
      .populate({ path: "customer", select: "name" })
      .populate({ path: "truck", select: "truckNumber" });

    return res.status(200).json({ success: true, data: bookings });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to fetch recent bookings",
    });
  }
};
