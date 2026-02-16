// src/controllers/admincontroller.js
import User from "../models/user.js";
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

// =============================
// 📧 Email Transporter
// =============================
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// =============================
// 📧 Reusable Email Sender
// =============================
const sendEmail = async (to, subject, html) => {
  try {
    await transporter.sendMail({
      from: process.env.SMTP_USER,
      to,
      subject,
      html,
    });
    console.log("📧 Email sent →", to);
  } catch (error) {
    console.error("❌ Email sending failed:", error.message);
    throw new Error("Email sending failed");
  }
};

// =============================
// 📋 List Users
// =============================
export const listUsers = async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
  res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// =============================
// 👤 Get One User
// =============================
export const getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user)
      return res.status(404).json({ message: "User not found" });

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// =============================
// ✏️ Update User
// =============================
export const updateUser = async (req, res) => {
  try {
    const data = { ...req.body };

    // Prevent password update here
    if (data.password) delete data.password;

    const user = await User.findByIdAndUpdate(req.params.id, data, {
      new: true,
    });

    if (!user)
      return res.status(404).json({ message: "User not found" });

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// =============================
// 🗑 Delete User
// =============================
export const deleteUser = async (req, res) => {
  try {
    const del = await User.findByIdAndDelete(req.params.id);
    if (!del)
      return res.status(404).json({ message: "User not found" });

    res.json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// =============================
// ✅ Approve Teacher
// =============================
export const approveUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user)
      return res.status(404).json({ message: "User not found" });

    if (user.role !== "teacher")
      return res.status(400).json({ message: "Only teachers can be approved" });

    user.approved = true;
    user.rejected = false;
    user.status = "approved";
    await user.save();

    await sendEmail(
      user.email,
      "SmartLearn - Teacher Account Approved 🎉",
      `
        <h2>Hello ${user.username} 🎉</h2>
        <p>Your teacher account has been <strong>approved</strong>.</p>
        <p>You can now log in and start teaching!</p>
      `
    );

    res.json({ message: "Teacher approved and email sent." });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// =============================
// ❌ Reject Teacher
// =============================
export const rejectUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user)
      return res.status(404).json({ message: "User not found" });

    if (user.role !== "teacher")
      return res.status(400).json({ message: "Only teachers can be rejected" });

    user.rejected = true;
    user.approved = false;
    user.status = "rejected";
    await user.save();

    await sendEmail(
      user.email,
      "SmartLearn - Teacher Application Update",
      `
        <h2>Hello ${user.username}</h2>
        <p>Unfortunately, your teacher application was <strong>rejected</strong>.</p>
        <p>You may reapply or contact the admin team.</p>
      `
    );

    res.json({ message: "Teacher rejected and email sent." });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
