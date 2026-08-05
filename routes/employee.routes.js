import express from "express";
import { getEmployeeReviews, getEmployeeStats } from "../controllers/employee.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = express.Router();

// All employee routes require authentication
router.use(authenticate);

// Get all customer reviews for verification monitoring
router.get("/reviews", getEmployeeReviews);

// Get employee dashboard statistics
router.get("/stats", getEmployeeStats);

export default router;
