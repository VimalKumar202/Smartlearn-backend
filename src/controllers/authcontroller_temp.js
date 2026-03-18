// ==========================
// Authentication Controller
// ==========================

import jwt from "jsonwebtoken";
import crypto from "crypto";
import User from "../models/user.js";
import Audit from "../models/Audit.js";
import sendEmail from "../utils/sendEmail.js";

// ==========================
// Helper: Generate JWT Token
// ==========================
const generateToken = (user, expires = "7d", extra = {}) => {
  return jwt.sign(
    { id: user._id, role: user.role, ...extra },
    process.env.JWT_SECRET,
    { expiresIn: expires }
  );
};

// ==========================
// User Signup Controller
// ==========================
export const signup = async (req, res) => {
  try {
    const { username, email, password, role, gender } = req.body;
    const file = req.file;

    if (!username || !email || !password || !role) {
      return res
        .status(400)
        .json({ message: "All required fields must be filled." });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res
        .status(400)
        .json({ message: "User already exists. Please login." });
    }

    const approved = role === "student";

    const user = new User({
      username,
      email,
      password,
      role,
      gender,
      idProof: file ? file.filename : undefined,
      approved,
      status: approved ? "approved" : "pending",
    });

    await user.save();

    await Audit.create({
      actorId: user._id,
      actorRole: user.role,
      action: "signup",
      targetId: user._id,
    });

    // Welcome Email
    try {
      const subject = "🎓 Welcome to SmartLearn!";
      const text = `
Hi ${username},

Welcome to SmartLearn!

Your account has been created successfully. ${
        role === "student"
          ? "You can now login to start learning!"
          : "Please wait for admin approval before accessing your dashboard."
      }

Best regards,
Team SmartLearn`;

      await sendEmail(email, subject, text);
      console.log(`✅ Welcome email sent to ${email}`);
    } catch (emailErr) {
      console.warn("⚠️ Email sending failed:", emailErr.message);
    }

    // Notify Admin if teacher registers
    if (role === "teacher") {
      try {
        const adminEmail =
          process.env.ADMIN_EMAIL || "technicalvimal33@gmail.com";

        const adminDashboardUrl =
          process.env.ADMIN_DASHBOARD_URL ||
          `${process.env.FRONTEND_URL || ""}/admin-dashboard.html`;

        const subject = "🧑‍🏫 New Teacher Approval Request - SmartLearn";
        const text = `
Hello Admin,

A new teacher has registered on SmartLearn and requires your approval.

👤 Name: ${username}
📧 Email: ${email}
⚧ Gender: ${gender || "Not specified"}

Please review their details in the admin dashboard and approve or reject the request.

🔗 Go to Admin Panel: ${adminDashboardUrl || "Admin dashboard URL not configured"}

Best,
SmartLearn System`;

        await sendEmail(adminEmail, subject, text);
        console.log(
          `📨 Approval request email sent to Admin (${adminEmail})`
        );
      } catch (adminErr) {
        console.warn("⚠️ Admin notification failed:", adminErr.message);
      }
    }

    return res.status(201).json({
      message: approved
        ? "Signup successful! You can now login."
        : "Signup successful! Awaiting admin approval.",
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        approved: user.approved,
        status: user.status,
      },
    });
  } catch (err) {
    console.error("Signup Error:", err);
    return res
      .status(500)
      .json({ message: "Signup failed", error: err.message });
  }
};

// ==========================
// User Login Controller
// ==========================
export const login = async (req, res) => {
  try {
    const { identifier, password, role } = req.body;

    if (!identifier || !password || !role) {
      return res.status(400).json({
        message: "Please provide username/email, password, and role.",
      });
    }

    const user = await User.findOne({
      $or: [{ email: identifier }, { username: identifier }],
    });

    if (!user) {
      return res
        .status(404)
        .json({ message: "No account found. Please signup first." });
    }

    if (user.role !== role) {
      return res.status(403).json({
        message: "Incorrect role selected. Please choose the correct one.",
      });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid password." });
    }

    if (user.role === "teacher" && !user.approved) {
      return res.status(403).json({
        message: "Your account is pending admin approval.",
      });
    }

    if (user.rejected) {
      return res.status(403).json({
        message: "Your signup has been rejected. Contact admin.",
      });
    }

    user.lastLogin = new Date();
    await user.save();

    const token = generateToken(user);

    await Audit.create({
      actorId: user._id,
      actorRole: user.role,
      action: "login",
      targetId: user._id,
    });

    try {
      await sendEmail(
        user.email,
        "🔐 New Login Detected",
        `Hello ${user.username},

You have successfully logged into your SmartLearn account on ${new Date().toLocaleString()}.

If this wasn't you, please reset your password immediately.

- Team SmartLearn`
      );
    } catch (emailErr) {
      console.warn("⚠️ Login email not sent:", emailErr.message);
    }

    return res.status(200).json({
      message: "Login successful!",
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Login Error:", err);
    return res
      .status(500)
      .json({ message: "Login failed", error: err.message });
  }
};

// ==========================
// Forgot Password Controller
// ==========================
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    if (!process.env.FRONTEND_URL) {
      return res.status(500).json({
        success: false,
        message: "FRONTEND_URL is not configured on server",
      });
    }

    const user = await User.findOne({ email });

    // Safer response for production
    if (!user) {
      return res.status(200).json({
        success: true,
        message: "If an account exists with this email, a reset link has been sent",
      });
    }

    const resetToken = crypto.randomBytes(32).toString("hex");
    const resetTokenHash = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    user.resetPasswordToken = resetTokenHash;
    user.resetPasswordExpire = Date.now() + 10 * 60 * 1000; // 10 mins
    await user.save();

    const resetURL = `${process.env.FRONTEND_URL}/resetpassword.html?token=${resetToken}`;

    const message = `
Hi ${user.username},

We received a password reset request for your SmartLearn account.
Click the link below to reset your password:

${resetURL}

This link will expire in 10 minutes.

If you did not request this, please ignore this email.
`;

    await sendEmail(
      user.email,
      "🔑 Password Reset Request - SmartLearn",
      message
    );

    console.log(`✅ Password reset email sent to ${user.email}`);

    return res.status(200).json({
      success: true,
      message: "If an account exists with this email, a reset link has been sent",
    });
  } catch (error) {
    console.error("❌ Forgot Password Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// ==========================
// Reset Password Controller
// ==========================
export const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({
        success: false,
        message: "New password is required",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    const cleanToken = token.trim();
    const resetTokenHash = crypto
      .createHash("sha256")
      .update(cleanToken)
      .digest("hex");

    const user = await User.findOne({
      resetPasswordToken: resetTokenHash,
      resetPasswordExpire: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired password reset token",
      });
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password has been reset successfully",
    });
  } catch (error) {
    console.error("❌ Reset Password Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// ==========================
// Admin Impersonation Controller
// ==========================
export const impersonate = async (req, res) => {
  try {
    const { targetUserId } = req.body;

    const targetUser = await User.findById(targetUserId).select("-password");
    if (!targetUser) {
      return res.status(404).json({ message: "Target user not found." });
    }

    const token = generateToken(targetUser, "30m", {
      impersonatedBy: req.user._id.toString(),
    });

    await Audit.create({
      actorId: req.user._id,
      actorRole: req.user.role,
      action: "impersonate",
      targetId: targetUser._id,
    });

    return res.status(200).json({
      message: "Impersonation token created successfully.",
      token,
    });
  } catch (err) {
    console.error("Impersonation Error:", err);
    return res.status(500).json({
      message: "Impersonation failed",
      error: err.message,
    });
  }
};