// src/routes/authRoutes.js
import express from "express";
import multer from "multer";
import {
  signup,
  login,
  impersonate,
  forgotPassword,
  resetPassword,
} from "../controllers/authcontroller.js";
import { protect } from "../middlewares/authMiddleware.js";
import { adminOnly } from "../middlewares/rolesMiddleware.js";
import { uploadIdProof } from "../middlewares/uploadIdProof.js";

const router = express.Router();
const upload = multer({ dest: "uploads/" }); // basic; you can customize storage

// Auth routes
router.post("/signup", uploadIdProof.single("idProof"), signup);
router.post("/login", login);
router.post("/impersonate", protect, adminOnly, impersonate);

// 🔹 New routes for password reset
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);

export default router;
