import express from "express";
import AdminSettings from "../models/AdminSettings.js";

const router = express.Router();

router.get("/settings", async (req, res) => {
  try {
    const s = await AdminSettings.findOne();

    return res.json({
      platformName: s?.platformName || "SmartLearn",
      supportEmail: s?.supportEmail || "smartlearn526@gmail.com",
      maintenanceMode: s?.maintenanceMode || false,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

export default router;
