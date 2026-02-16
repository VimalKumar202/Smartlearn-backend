import express from "express";
import User from "../models/user.js";
import Performance from "../models/performance.js";

const router = express.Router();

// 1️⃣ GET ALL STUDENTS
router.get("/students", async (req, res) => {
  try {
    const students = await User.find({ role: "student" }).select("username email gender");
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// 2️⃣ GET STUDENT PERFORMANCE
router.get("/student/:id/performance", async (req, res) => {
  try {
    const performance = await Performance.findOne({ studentId: req.params.id });

    if (!performance)
      return res.json({
        subjects: [],
        weakTopics: []
      });

    res.json(performance);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// 3️⃣ GET STUDENT DETAILS
router.get("/student/:id", async (req, res) => {
  try {
    const student = await User.findById(req.params.id).select("username email gender");
    res.json(student);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
