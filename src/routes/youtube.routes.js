import express from "express";
import { searchYoutube } from "../controllers/youtube.controller.js";

const router = express.Router();

router.get("/search", searchYoutube);

export default router;
