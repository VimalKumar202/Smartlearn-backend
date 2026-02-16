import express from "express";
import User from "../models/user.js";
import { protect } from "../middlewares/authMiddleware.js"; // ✅ use named export

const router = express.Router();

// ✅ GET current user settings
router.get("/me", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select(
      "username email preferences profile role status"
    );

    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({
      username: user.username,
      email: user.email,
      preferences: user.preferences || { sound: true, emailNotifications: true },
      profile: user.profile || {},
      role: user.role,
      status: user.status,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ UPDATE settings
router.put("/me", protect, async (req, res) => {
  try {
    const { username, preferences, profile } = req.body;

    const update = {};
    if (username !== undefined) update.username = username;

    if (preferences?.sound !== undefined) update["preferences.sound"] = preferences.sound;
    if (preferences?.emailNotifications !== undefined)
      update["preferences.emailNotifications"] = preferences.emailNotifications;

    if (profile?.phone !== undefined) update["profile.phone"] = profile.phone;
    if (profile?.avatar !== undefined) update["profile.avatar"] = profile.avatar;

    const updatedUser = await User.findByIdAndUpdate(req.user._id, update, {
      new: true,
    }).select("username email preferences profile");

    res.json({
      message: "Settings updated",
      user: updatedUser,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
