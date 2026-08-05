import { Router } from "express";
import { getRFIDLogs, scanTruck } from "../controllers/rfid.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import { ROLES } from "../config/roles.js";

const router = Router();

router.use(protect);
router.post("/scan", authorizeRoles(ROLES.ADMIN, ROLES.EMPLOYEE), scanTruck);
router.get("/logs", authorizeRoles(ROLES.ADMIN, ROLES.EMPLOYEE), getRFIDLogs);

export default router;
