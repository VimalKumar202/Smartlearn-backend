import express from "express";
import { protect } from "../middlewares/authMiddleware.js";
import { getMyLearningReport } from "../controllers/reportController.js";

const router = express.Router();

// ✅ use the same controller name you imported
router.get("/my", protect, getMyLearningReport);

export default router;
