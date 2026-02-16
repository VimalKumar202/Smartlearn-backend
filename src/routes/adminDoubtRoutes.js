import express from "express";
import {
  getDoubtAnalytics,
  getAllDoubtsAdmin,
  deleteDoubtAdmin,
} from "../controllers/adminDoubtController.js";
import { protect, adminOnly } from "../middlewares/authMiddleware.js";

const router = express.Router();

/* Analytics */
router.get("/doubts/analytics", protect, adminOnly, getDoubtAnalytics);

/* Get all doubts */
router.get("/doubts", protect, adminOnly, getAllDoubtsAdmin);

/* DELETE doubt (IMPORTANT: :id REQUIRED) */
router.delete("/doubts/:id", protect, adminOnly, deleteDoubtAdmin);

export default router;
