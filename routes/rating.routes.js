import { Router } from "express";

import { rateDriver } from "../controllers/rating.controller.js";
import { ROLES } from "../config/roles.js";
import { protect } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

const router = Router();

router.use(protect);
router.use(authorizeRoles(ROLES.CUSTOMER));

router.post("/:bookingId", rateDriver);

export default router;
