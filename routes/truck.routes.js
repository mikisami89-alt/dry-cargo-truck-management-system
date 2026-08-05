import { Router } from "express";
import { protect } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import { ROLES } from "../config/roles.js";
import {
  createTruck,
  getAllTrucks,
  getAvailableTrucks,
  updateTruckStatus,
} from "../controllers/truck.controller.js";

const router = Router();

// Public reads (can be changed to protected easily if desired later)
router.get("/", getAllTrucks);
router.get("/available", getAvailableTrucks);

// Admin-only create
router.post(
  "/",
  protect,
  authorizeRoles(ROLES.ADMIN),
  createTruck
);

// Admin + employee can update status
router.put(
  "/:id/status",
  protect,
  authorizeRoles(ROLES.ADMIN, ROLES.EMPLOYEE),
  updateTruckStatus
);

export default router;
