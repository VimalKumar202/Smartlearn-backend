import express from "express";
import { getStudentMaterials } from "../controllers/studentMaterialsController.js";
import { protect, studentOnly } from "../middlewares/authMiddleware.js";

const router = express.Router();

// ✅ Student sees teacher materials
router.get("/", protect, studentOnly, getStudentMaterials);

export default router;
