// src/models/user.js
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true },
    displayName: { type: String },
    email: { type: String, required: true, unique: true, index: true },
    password: { type: String, required: true },
    // ✅ ADD THESE:
    resetPasswordToken: { type: String },
    resetPasswordExpire: { type: Date },

    // user role
    role: {
      type: String,
      enum: ["student", "teacher", "admin"],
      default: "student",
    },

    gender: { type: String },
    idProof: { type: String }, // file name or URL of ID document

    // approval system (for teachers)
    approved: { type: Boolean, default: false },
    rejected: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    preferences: {
      // ✅ NEW
      sound: { type: Boolean, default: true },
      emailNotifications: { type: Boolean, default: true },
    },
    profile: {
      // ✅ NEW
      phone: { type: String },
      avatar: { type: String },
    },
    createdByAdmin: { type: Boolean, default: false },
    lastLogin: { type: Date },
  },
  { timestamps: true },
);

// 🔐 Password hashing before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// 🔍 Compare password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// 🧾 Virtual for displaying role status easily
userSchema.virtual("isTeacherPending").get(function () {
  return this.role === "teacher" && !this.approved && !this.rejected;
});

export default mongoose.model("User", userSchema);
