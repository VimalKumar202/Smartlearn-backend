import express from "express";
import { protect } from "../middlewares/authMiddleware.js";
import  upload  from "../middlewares/uploadMiddleware.js";

import {
  uploadContent,
  getMyContent,
  getAllContent,
  updateContent,
  deleteContent,
} from "../controllers/contentController.js";


const router = express.Router();

router.post("/upload", protect, upload.single("file"), uploadContent);
router.get("/my", protect, getMyContent);
router.get("/all", protect, getAllContent);
router.put(
  "/:id",
  protect,
  upload.single("file"), // 🔥 REQUIRED
  updateContent,
);
router.delete("/:id", protect, deleteContent);


export default router;
