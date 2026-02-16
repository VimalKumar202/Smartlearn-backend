import express from "express";
import { protect, adminOnly } from "../middlewares/authMiddleware.js";
import {
  getAdminSettings,
  updateAdminSettings,
} from "../controllers/adminSettingsController.js";

const router = express.Router();

// ✅ base: /api/admin-settings
router.get("/", protect, adminOnly, getAdminSettings);
router.put("/", protect, adminOnly, updateAdminSettings);

export default router;
