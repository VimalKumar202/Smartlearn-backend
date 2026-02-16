import express from "express";
import path from "path";
import fs from "fs";
import { protect, adminOnly } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/id-proof/:file", protect, adminOnly, (req, res) => {
  const fileName = req.params.file;

  // ✅ FIX: correct folder
  const filePath = path.join(process.cwd(), "uploads", "idproof", fileName);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ message: "ID proof not found" });
  }

  // ✅ preview
  res.setHeader("Content-Disposition", "inline");

  // ✅ set correct content-type (optional)
  const ext = path.extname(fileName).toLowerCase();
  const mime =
    ext === ".pdf" ? "application/pdf"
    : ext === ".png" ? "image/png"
    : ext === ".jpg" || ext === ".jpeg" ? "image/jpeg"
    : ext === ".webp" ? "image/webp"
    : "application/octet-stream";

  res.type(mime);
  return res.sendFile(filePath);
});

export default router;
