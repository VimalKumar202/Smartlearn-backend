import express from "express";
import {
  generateAiQuiz,
  getAllQuizzes,
  getQuizById,
  submitQuiz,
  deleteQuiz,
  getMyAttempts
} from "../controllers/quizController.js";

import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getAllQuizzes);
router.get("/attempts/my", protect, getMyAttempts);
router.get("/:id", protect, getQuizById);
router.post("/generate-ai", protect, generateAiQuiz);
router.post("/:id/submit", protect, submitQuiz);
router.delete("/:id", protect, deleteQuiz);

export default router;
