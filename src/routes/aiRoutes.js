import express from "express";
import { generateNotes } from "../controllers/aiNotesController.js";
import upload from "../middlewares/uploadMiddleware.js";
import { runGroq } from "../config/groq.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post(
  "/generate-notes",
  upload.single("file"), // ✅ FIRST
  protect,               // ✅ AFTER multer
  generateNotes
);



// ✅ NEW: Chat route for SmartLearn Assistant
router.post("/ask", async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({ reply: "Prompt is required" });
    }

    const reply = await runGroq(prompt);
    res.json({ reply });

  } catch (err) {
    console.error("❌ Chat AI Error:", err.message);
    res.status(500).json({ reply: "AI Server Error" });
  }
});
export default router;
