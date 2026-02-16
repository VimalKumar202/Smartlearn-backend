import express from "express";
import {
  askDoubt,
  getMyDoubts,
  deleteMyDoubt,
  getPendingDoubts,
  replyToDoubt,
  
} from "../controllers/doubtController.js";

import {
  protect,
  studentOnly,
  teacherOnly,
  
} from "../middlewares/authMiddleware.js";

const router = express.Router();

// ================= STUDENT =================
router.post("/", protect, studentOnly, askDoubt);
router.get("/my", protect, studentOnly, getMyDoubts);
router.delete("/:id", protect, studentOnly, deleteMyDoubt);

// ================= TEACHER =================
router.get("/teacher/pending", protect, teacherOnly, getPendingDoubts);
router.put("/:id/reply", protect, teacherOnly, replyToDoubt);



export default router;
