import express from "express";
import { protect } from "../middlewares/authMiddleware.js";
import upload from "../middlewares/uploadMiddleware.js";

import {
  uploadNote,
  getMyNotes,
  searchNotes,
  getNotesBySubject,
  updateNote,
  deleteNote,
} from "../controllers/noteController.js";

const router = express.Router();

router.post("/upload", protect, upload.single("file"), uploadNote);

router.get("/my", protect, getMyNotes);
router.get("/search", protect, searchNotes);
router.get("/subject/:subject", protect, getNotesBySubject);

router.put("/:id", protect, updateNote);
router.delete("/:id", protect, deleteNote);

export default router;
