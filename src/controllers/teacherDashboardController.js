import Doubt from "../models/doubt.js";
import Announcement from "../models/announcement.js";
import User from "../models/user.js";
import Content from "../models/Content.js";

export const getTeacherDashboard = async (req, res) => {
  try {
    const teacherId = req.user._id; // ✅ NOW IN SCOPE

    // 📊 Stats
    const totalStudents = await User.countDocuments({ role: "student" });

    const activeAnnouncements = await Announcement.countDocuments({
      role: "teacher",
      expiresAt: { $gt: new Date() },
    });

    const pendingDoubts = await Doubt.countDocuments({
      isAnswered: false,
    });

    // ✅ TEACHER NOTES THIS WEEK (FIXED)
    const notesThisWeek = await Content.countDocuments({
      contentType: "Note",
      uploadedBy: teacherId,
      createdAt: {
        $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      },
    });
    // ✅ TOTAL ASSIGNMENTS (all-time, by this teacher)
    const totalAssignments = await Content.countDocuments({
      contentType: "Assignment",
      uploadedBy: teacherId,
    });

    // ❓ Latest doubts
    const latestDoubts = await Doubt.find({ isAnswered: false })
      .populate("student", "username")
      .sort({ createdAt: -1 })
      .limit(5);

    
    res.json({
      stats: {
        totalStudents,
        
        pendingDoubts,
        notesThisWeek,
        totalAssignments,
      },
      latestDoubts,
      
    });

  } catch (error) {
    console.error("Dashboard Error:", error);
    res.status(500).json({ message: "Dashboard load failed" });
  }
};
