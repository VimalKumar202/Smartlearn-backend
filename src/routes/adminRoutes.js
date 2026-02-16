import express from "express";
import {
  listUsers,
  getUser,
  updateUser,
  deleteUser,
  approveUser,
  rejectUser
} from "../controllers/admincontroller.js";

import {
  getAllTeacherVideos,
  toggleVideoStatus,
  deleteVideo
} from "../controllers/teachervideos.controller.js";

import { protect } from "../middlewares/authMiddleware.js";
import { isAdmin } from "../middlewares/rolesMiddleware.js";


const router = express.Router();

// ===============================
// 📺 Teacher Lectures (ADMIN)  ✅ MUST BE FIRST
// ===============================
router.get("/videos", protect, isAdmin, getAllTeacherVideos);
router.patch("/videos/:id/status", protect, isAdmin, toggleVideoStatus);
router.delete("/videos/:id", protect, isAdmin, deleteVideo);

// ===============================
// 👨‍🏫 Teacher Approvals
// ===============================
router.put("/approve/:id", protect, isAdmin, approveUser);
router.put("/reject/:id", protect, isAdmin, rejectUser);

// ===============================
// 👥 User Management (KEEP LAST)
// ===============================
router.get("/", protect, isAdmin, listUsers);
router.get("/:id", protect, isAdmin, getUser);
router.put("/:id", protect, isAdmin, updateUser);
router.delete("/:id", protect, isAdmin, deleteUser);

export default router;
