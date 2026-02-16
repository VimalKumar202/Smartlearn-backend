import express from "express";
import multer from "multer";
import fs from "fs";
import { createRequire } from "module";
import { runGroq } from "../config/groq.js";

const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse");

const router = express.Router();
const upload = multer({ dest: "uploads/" });

router.post("/generate-notes", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // ✅ Get type from frontend
    const { type } = req.body;

    // Read PDF
    const buffer = fs.readFileSync(req.file.path);
    const data = await pdfParse(buffer);

    const extractedText = data.text
      .replace(/\s+/g, " ")
      .slice(0, 12000);

    if (!extractedText.trim()) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ message: "PDF contains no readable text" });
    }

    // 🔥 Prompt selector
    let prompt = "";

    if (type === "summary") {
      prompt = `
You are an expert teacher.
Generate a clear and concise SUMMARY:
- Short paragraphs
- Simple language
- Exam-oriented

Content:
${extractedText}
`;
    } else if (type === "keypoints") {
      prompt = `
You are an expert teacher.
Extract IMPORTANT KEY POINTS:
- Bullet points
- Highlight definitions
- Focus on exams

Content:
${extractedText}
`;
    } else if (type === "questions") {
      prompt = `
You are an expert teacher.
Generate PRACTICE QUESTIONS:
- 10–15 exam-oriented questions
- Mix of short & long answers

Content:
${extractedText}
`;
    } else if (type === "easy") {
      prompt = `
You are an expert teacher.
Explain in VERY SIMPLE language:
- Beginner-friendly
- Real-life examples
- Step-by-step explanation

Content:
${extractedText}
`;
    } else {
      prompt = `
Create structured STUDY NOTES:
- Headings & subheadings
- Bullet points
- Important definitions

Content:
${extractedText}
`;
    }

    // 🔥 Call Groq
    const notes = await runGroq(
      prompt,
      "You are SmartLearn AI, an expert academic tutor."
    );

    // Cleanup
    fs.unlinkSync(req.file.path);

    res.json({ success: true, notes });

  } catch (error) {
    console.error("AI Notes Error:", error);

    if (req.file) fs.unlinkSync(req.file.path);

    res.status(500).json({
      success: false,
      message: "AI generation failed",
      error: error.message,
    });
  }
});

export default router;
