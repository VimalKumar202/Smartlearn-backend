// controllers/plannerController.js
import Planner from "../models/Planner.js";

// ======================
// ➕ ADD TASK
// ======================
export const addTask = async (req, res) => {
  try {
    const task = await Planner.create({
      ...req.body,
      user: req.user.id,
    });

    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ======================
// 📋 GET MY TASKS
// ======================
export const getMyTasks = async (req, res) => {
  try {
    const tasks = await Planner.find({ user: req.user.id }).sort({
      date: 1,
    });
    res.json({ tasks });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ======================
// ✏️ UPDATE TASK (FIXED)
// ======================
export const updateTask = async (req, res) => {
  try {
    const task = await Planner.findOne({
      _id: req.params.id,
      user: req.user._id   // 🔥 THIS IS CRITICAL
    });

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    Object.assign(task, req.body);
    await task.save();

    res.json({ message: "Task updated", task });

  } catch (err) {
    console.error("Update task error:", err);
    res.status(500).json({ message: "Failed to update task" });
  }
};

// ======================
// ✔ UPDATE STATUS
// ======================
export const updateTaskStatus = async (req, res) => {
  try {
    const task = await Planner.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { status: req.body.status },
      { new: true }
    );

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ======================
// ❌ DELETE TASK
// ======================
export const deleteTask = async (req, res) => {
  try {
    const task = await Planner.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.json({ message: "Task deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};



