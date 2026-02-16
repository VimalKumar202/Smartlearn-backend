import mongoose from "mongoose";

const AdminSettingsSchema = new mongoose.Schema(
  {
    platformName: { type: String, default: "SmartLearn" },
    supportEmail: { type: String, default: "smartlearn526@gmail.com" },

    maintenanceMode: { type: Boolean, default: false },
    allowNewSignups: { type: Boolean, default: true },

    requireEmailVerification: { type: Boolean, default: true },
    sessionTimeoutMinutes: { type: Number, default: 60 },
    maxLoginAttempts: { type: Number, default: 5 },

    maxUploadMB: { type: Number, default: 10 },
    allowedTypes: { type: String, enum: ["pdf", "pdf_image"], default: "pdf" },
    autoCleanup: { type: Boolean, default: true },

    platformDisabled: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model("AdminSettings", AdminSettingsSchema);
