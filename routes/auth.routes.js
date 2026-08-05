import { Router } from "express";
import {
  getCurrentUser,
  loginUser,
  refreshAccessToken,
  registerUser,
  googleLogin,
} from "../controllers/auth.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/google", googleLogin);
router.post("/refresh", refreshAccessToken);
router.get("/me", protect, getCurrentUser);

export default router;
