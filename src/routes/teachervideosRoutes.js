import express from "express";
import Video from "../models/Video.js";
import { getStudentTeacherVideos } from "../controllers/teachervideos.Controller.js";
import {protect} from "../middlewares/authMiddleware.js";

const router = express.Router();

/**
 * ===============================
 * 1️⃣ UPLOAD VIDEO (TEACHER)
 * ===============================
 */
router.post("/videos/upload", protect, async (req, res) => {
  try {
    if (req.user.role !== "teacher") {
      return res.status(403).json({ message: "Only teachers can upload videos" });
    }

    const { title, youtubeUrl, subject, description } = req.body;

    const video = await Video.create({
      title,
      youtubeUrl,
      subject,
      description,
      teacherId: req.user._id,
    });

    res.status(201).json(video);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/**
 * ===============================
 * 2️⃣ MY UPLOADED VIDEOS
 * ===============================
 */
router.get("/videos/my-videos", protect, async (req, res) => {
  try {
    const videos = await Video.find({ teacherId: req.user._id })
      .sort({ createdAt: -1 });

    res.json(videos);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/**
 * ===============================
 * 3️⃣ DELETE MY VIDEO
 * ===============================
 */
router.delete("/videos/:id", protect, async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);

    if (!video) {
      return res.status(404).json({ message: "Video not found" });
    }

    if (video.teacherId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    await video.deleteOne();
    res.json({ message: "Video deleted successfully" });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 👨‍🎓 Student endpoint
router.get("/student", protect, getStudentTeacherVideos);
export default router;
