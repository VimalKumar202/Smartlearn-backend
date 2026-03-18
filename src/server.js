import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

import connectDB from "./config/db.js";
import User from "./models/user.js";
import { superAdmin } from "./config/superAdmin.js";

// Routes
import authRoutes from "./routes/authRoutes.js";
import noteRoutes from "./routes/noteRoutes.js";
import quizRoutes from "./routes/quizRoutes.js";
import teacherRoutes from "./routes/teacherRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import youtubeRoutes from "./routes/youtube.routes.js";
import plannerRoutes from "./routes/plannerRoutes.js";
import teacherVideoRoutes from "./routes/teachervideosRoutes.js";
import announcementRoutes from "./routes/announcementRoutes.js";
import doubtRoutes from "./routes/doubtRoutes.js";
import aiNotesRoutes from "./routes/aiNotesRoutes.js";
import adminDoubtRoutes from "./routes/adminDoubtRoutes.js";
import teacherDashboardRoutes from "./routes/teacherDashboardRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import contentRoutes from "./routes/contentRoutes.js";
import settingsRoutes from "./routes/settings.js";
import reportRoutes from "./routes/reportRoutes.js";
import adminSettingsRoutes from "./routes/adminSettingsRoutes.js";
import publicSettingsRoutes from "./routes/publicSettingsRoutes.js";
import adminFilesRoutes from "./routes/adminFilesRoutes.js";
import studentMaterialsRoutes from "./routes/studentMaterialsRoutes.js";

connectDB();

const app = express();

// Fix __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/* ===========================
   CORS
=========================== */
const allowedOrigins = [
  "http://localhost:5500",
  "http://127.0.0.1:5500",
  "http://127.0.0.1:5501",
  "https://smartlearn3.netlify.app",
  process.env.FRONTEND_URL,
  process.env.FRONTEND_URL_2,
].filter(Boolean);

const corsOptions = {
  origin(origin, callback) {
    if (!origin) return callback(null, true);

    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    console.log("CORS blocked origin:", origin);
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));
app.options("*", cors(corsOptions));

/* ===========================
   Middlewares
=========================== */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* ===========================
   Static Files
=========================== */
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

/* ===========================
   API Routes
=========================== */
app.use("/api/auth", authRoutes);
app.use("/api/notes", noteRoutes);
app.use("/api/quiz", quizRoutes);
app.use("/api/teacher", teacherRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/youtube", youtubeRoutes);
app.use("/api/ai-notes", aiNotesRoutes);
app.use("/api/planner", plannerRoutes);
app.use("/api/teacher", teacherVideoRoutes);
app.use("/api/announcements", announcementRoutes);
app.use("/api/content", contentRoutes);
app.use("/api/doubts", doubtRoutes);
app.use("/api/teacher", teacherDashboardRoutes);
app.use("/api/admin", adminDoubtRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/report", reportRoutes);
app.use("/api/admin-settings", adminSettingsRoutes);
app.use("/api/public", publicSettingsRoutes);
app.use("/api/admin", adminFilesRoutes);
app.use("/api/student-materials", studentMaterialsRoutes);

/* ===========================
   Health Check
=========================== */
app.get("/", (req, res) => {
  res.send("SmartLearn Backend is running");
});

/* ===========================
   Super Admin Auto Create
=========================== */
mongoose.connection.once("open", async () => {
  console.log("✅ MongoDB connection established.");

  try {
    const exist = await User.findOne({ email: superAdmin.email });

    if (!exist) {
      const admin = new User(superAdmin);
      await admin.save();
      console.log("🛡 Super Admin created:", superAdmin.email);
    } else {
      console.log("🛡 Super Admin already exists.");
    }
  } catch (error) {
    console.error("❌ Error creating super admin:", error.message);
  }
});

/* ===========================
   Global Error Handler
=========================== */
app.use((err, req, res, next) => {
  console.error("❌ Error:", err.message);

  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

console.log("GROQ_API_KEY loaded:", process.env.GROQ_API_KEY ? "YES" : "NO");
