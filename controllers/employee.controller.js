import Booking from "../models/Booking.js";
import Truck from "../models/Truck.js";
import User from "../models/User.js";
import { ROLES } from "../config/roles.js";

/**
 * Get all customer reviews for completed deliveries
 * Employee-only endpoint for cargo verification monitoring
 */
export const getEmployeeReviews = async (req, res) => {
    try {
        const role = req.user?.role;
        if (role !== ROLES.EMPLOYEE && role !== ROLES.ADMIN) {
            return res.status(403).json({ success: false, message: "Access denied" });
        }

        // Find all completed bookings with customer ratings
        const bookings = await Booking.find({
            "customerRating.score": { $exists: true, $ne: null },
        })
            .populate({ path: "customer", select: "name email" })
            .populate({
                path: "truck",
                select: "truckNumber capacity driver",
                populate: { path: "driver", select: "name email" }
            })
            .sort({ "customerRating.ratedAt": -1, updatedAt: -1 });

        // Transform bookings into review format
        const reviews = bookings.map((booking) => ({
            id: booking._id,
            customer: {
                name: booking.customer?.name || "Unknown Customer",
                email: booking.customer?.email || "",
            },
            rating: booking.customerRating?.score || 0,
            comment: booking.customerRating?.review || "",
            ratedAt: booking.customerRating?.ratedAt || booking.updatedAt,
            truck: {
                id: booking.truck?._id || null,
                truckNumber: booking.truck?.truckNumber || "N/A",
                capacity: booking.truck?.capacity || 0,
            },
            driver: {
                id: booking.truck?.driver?._id || null,
                name: booking.truck?.driver?.name || "Unassigned",
                email: booking.truck?.driver?.email || "",
            },
            cargo: {
                details: booking.cargoDetails || "N/A",
                pickupLocation: booking.pickupLocation || "N/A",
                destination: booking.destination || "N/A",
            },
            verification: {
                loadingConfirmed: booking.loadingConfirmed || false,
                unloadingConfirmed: booking.unloadingConfirmed || false,
                status: booking.status || "pending",
            },
            bookingId: booking._id,
            createdAt: booking.createdAt,
            completedAt: booking.updatedAt,
        }));

        // Calculate analytics
        const analytics = {
            totalReviews: reviews.length,
            averageRating: reviews.length > 0
                ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
                : 0,
            verifiedDeliveries: reviews.filter(r =>
                r.verification.loadingConfirmed && r.verification.unloadingConfirmed
            ).length,
            completedDeliveries: reviews.filter(r =>
                r.verification.status === "completed"
            ).length,
            satisfactionRate: reviews.length > 0
                ? ((reviews.filter(r => r.rating >= 4).length / reviews.length) * 100).toFixed(1)
                : 0,
        };

        return res.status(200).json({
            success: true,
            data: {
                reviews,
                analytics,
            },
        });
    } catch (error) {
        console.error("Error fetching employee reviews:", error);
        return res.status(500).json({
            success: false,
            message: error?.message || "Failed to fetch reviews",
        });
    }
};

/**
 * Get employee dashboard statistics
 */
export const getEmployeeStats = async (req, res) => {
    try {
        const role = req.user?.role;
        if (role !== ROLES.EMPLOYEE && role !== ROLES.ADMIN) {
            return res.status(403).json({ success: false, message: "Access denied" });
        }

        const [
            totalBookings,
            pendingBookings,
            completedBookings,
            totalTrucks,
            totalDrivers,
        ] = await Promise.all([
            Booking.countDocuments(),
            Booking.countDocuments({ status: "pending" }),
            Booking.countDocuments({ status: "completed" }),
            Truck.countDocuments(),
            User.countDocuments({ role: ROLES.DRIVER }),
        ]);

        return res.status(200).json({
            success: true,
            data: {
                totalBookings,
                pendingBookings,
                completedBookings,
                totalTrucks,
                totalDrivers,
            },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error?.message || "Failed to fetch employee stats",
        });
    }
};
