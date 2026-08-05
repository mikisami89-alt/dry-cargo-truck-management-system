import { Router } from "express";

import {
  confirmLoading,
  confirmUnloading,
  getAssignedBookings,
  getDriverReviews,
} from "../controllers/driver.controller.js";
import { ROLES } from "../config/roles.js";
import { protect } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

const router = Router();

router.use(protect);
router.use(authorizeRoles(ROLES.DRIVER));

router.get("/bookings", getAssignedBookings);
router.get("/reviews", getDriverReviews);
router.put("/:bookingId/loading", confirmLoading);
router.put("/:bookingId/unloading", confirmUnloading);

export default router;
