import express from "express";
import { protect } from "../middlewares/authMiddleware.js";
import { getTeacherDashboard } from "../controllers/teacherDashboardController.js";

const router = express.Router();

// Admin + Approved Teacher allowed
router.get("/dashboard", protect, getTeacherDashboard);

export default router;
