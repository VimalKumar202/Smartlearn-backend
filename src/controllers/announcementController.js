import Announcement from "../models/announcement.js";

export const createAnnouncement = async (req, res) => {
  try {
    const { message, expiryDays = 5 } = req.body;

    if (!message) {
      return res.status(400).json({ message: "Message is required" });
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + Number(expiryDays));

    const announcement = await Announcement.create({
      message,
      attachment: req.file ? `/uploads/${req.file.filename}` : "",
      postedBy: req.user._id,
      role: req.user.role,
      expiresAt,
    });

    res.status(201).json({ success: true, announcement });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAnnouncements = async (req, res) => {
  try {
    let query = {};

    // 🎓 STUDENT → only active announcements
    if (req.user.role === "student") {
      query.expiresAt = { $gt: new Date() };
    }

    // 👨‍🏫 TEACHER → only their announcements (active only)
    if (req.user.role === "teacher") {
      query.postedBy = req.user._id;
      query.expiresAt = { $gt: new Date() };
    }

    // 👑 ADMIN → NO FILTER (see everything)

    const announcements = await Announcement.find(query)
      .populate("postedBy", "username email role")
      .sort({ createdAt: -1 });

    res.json(announcements);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



export const deleteAnnouncement = async (req, res) => {
  const announcement = await Announcement.findById(req.params.id);

  if (!announcement) {
    return res.status(404).json({ message: "Announcement not found" });
  }

  // ✅ Admin can delete any
  if (req.user.role === "admin") {
    await announcement.deleteOne();
    return res.json({ message: "Deleted by admin" });
  }

  // ✅ Teacher can delete own
  if (
    req.user.role === "teacher" &&
    announcement.postedBy.toString() === req.user._id.toString()
  ) {
    await announcement.deleteOne();
    return res.json({ message: "Deleted by teacher" });
  }

  res.status(403).json({ message: "Access denied" });
};
