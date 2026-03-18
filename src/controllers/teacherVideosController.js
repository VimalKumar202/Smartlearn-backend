import Video from "../models/Video.js";

// 👨‍🎓 STUDENT → GET ALL TEACHER VIDEOS
export const getStudentTeacherVideos = async (req, res) => {
  try {
    const videos = await Video.find()
      .populate("teacherId", "username email") // ✅ FIX HERE
      .sort({ createdAt: -1 });

    res.json(videos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to load teacher videos" });
  }
};



// ===============================
// 📺 ADMIN → GET ALL VIDEOS
// ===============================
export const getAllTeacherVideos = async (req, res) => {
  try {
    const videos = await Video.find()
      .populate("teacherId", "username email") // ✅ POPULATE
      .sort({ createdAt: -1 });

    res.json(videos);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load videos" });
  }
};

// ===============================
// 🚫 ADMIN → BLOCK / UNBLOCK
// ===============================
export const toggleVideoStatus = async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) return res.status(404).json({ message: "Video not found" });

    video.status = video.status === "published" ? "draft" : "published";
    await video.save();

    res.json({ message: "Video status updated", status: video.status });
  } catch (err) {
    res.status(500).json({ message: "Failed to update video status" });
  }
};

// ===============================
// 🗑 ADMIN → DELETE VIDEO
// ===============================
export const deleteVideo = async (req, res) => {
  try {
    await Video.findByIdAndDelete(req.params.id);
    res.json({ message: "Video deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete video" });
  }
};