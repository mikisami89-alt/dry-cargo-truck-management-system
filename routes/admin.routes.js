import { Router } from "express";

import {
  getDashboardStats,
  getRecentBookings,
} from "../controllers/adminDashboard.controller.js";
import {
  createDriver,
  createEmployee,
  deleteUser,
  getAllUsers,
} from "../controllers/adminUser.controller.js";
import { assignDriverToTruck, deleteTruck } from "../controllers/adminTruck.controller.js";
import { ROLES } from "../config/roles.js";
import { protect } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

const router = Router();

router.use(protect);
router.use(authorizeRoles(ROLES.ADMIN));

router.get("/dashboard", getDashboardStats);
router.get("/recent-bookings", getRecentBookings);

router.post("/create-employee", createEmployee);
router.post("/create-driver", createDriver);
router.get("/users", getAllUsers);
router.delete("/users/:id", deleteUser);

router.put("/trucks/:truckId/assign-driver", assignDriverToTruck);
router.delete("/trucks/:id", deleteTruck);

export default router;
