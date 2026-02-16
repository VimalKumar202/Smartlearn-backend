// controllers/adminSettingsController.js
import AdminSettings from "../models/AdminSettings.js";

const getSingleton = async () => {
  let doc = await AdminSettings.findOne();
  if (!doc) doc = await AdminSettings.create({});
  return doc;
};

export const getAdminSettings = async (req, res) => {
  try {
    console.log("✅ GET /api/admin/settings by:", req.user?.email, req.user?.role);
    const settings = await getSingleton();
    return res.json(settings);
  } catch (err) {
    console.error("❌ getAdminSettings ERROR:", err);
    return res.status(500).json({ message: err.message });
  }
};

export const updateAdminSettings = async (req, res) => {
  try {
    console.log("✅ PUT /api/admin/settings payload:", req.body);
    const settings = await getSingleton();

    const allowed = [
      "platformName","supportEmail","maintenanceMode","allowNewSignups",
      "requireEmailVerification","sessionTimeoutMinutes","maxLoginAttempts",
      "maxUploadMB","allowedTypes","autoCleanup","platformDisabled"
    ];

    for (const key of allowed) {
      if (req.body[key] !== undefined) settings[key] = req.body[key];
    }

    await settings.save();
    return res.json({ success: true, settings });
  } catch (err) {
    console.error("❌ updateAdminSettings ERROR:", err);
    return res.status(500).json({ message: err.message });
  }
};
