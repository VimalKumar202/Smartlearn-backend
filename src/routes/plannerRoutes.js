import express from "express";
import {protect} from "../middlewares/authMiddleware.js";
import {
  addTask,
  getMyTasks,
  updateTask,
  deleteTask,
  updateTaskStatus
} from "../controllers/plannerController.js";

const router = express.Router();

// ✅ GET tasks
router.get("/my-tasks", protect, getMyTasks);

// ✅ ADD task
router.post("/add", protect, addTask);

// ✅ UPDATE task (THIS WAS FAILING)
router.put("/:id", protect, updateTask);

// ✅ UPDATE status
router.patch("/:id/status", protect, updateTaskStatus);

// ✅ DELETE task
router.delete("/:id", protect, deleteTask);




export default router;
