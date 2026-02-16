import express from "express";
import {
  createAnnouncement,
  getAnnouncements,
  deleteAnnouncement,
} from "../controllers/announcementController.js";

import { protect, teacherOnly, adminOnly } from "../middlewares/authMiddleware.js";
import  upload  from "../middlewares/uploadMiddleware.js";

const router = express.Router();

/* ================= TEACHER ================= */

// Create announcement
router.post(
  "/",
  protect,
  teacherOnly,
  upload.single("attachment"),
  createAnnouncement
);

/* ================= ADMIN ================= */

// ✅ ADMIN MUST COME BEFORE "/"
router.get(
  "/admin/all",
  protect,
  adminOnly,
  getAnnouncements
);

// Delete announcement (admin)
router.delete(
  "/:id",
  protect,
  deleteAnnouncement
);

/* ================= USERS ================= */

// Students + teachers
router.get("/", protect, getAnnouncements);

export default router;
