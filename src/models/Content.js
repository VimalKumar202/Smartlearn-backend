import mongoose from "mongoose";   // ✅ REQUIRED

const contentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },

    contentType: {
      type: String,
      enum: ["Note", "Assignment"],
      required: true,
    },
    subject: {
      type: String,
      required: true,
    },

    fileUrl: {
      type: String,
      required: true,
    },

    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // ✅ NEW — IMPORTANT FOR STUDENT VISIBILITY
    uploadedByRole: {
      type: String,
      enum: ["teacher", "student", "admin"],
      default: "teacher",
      index: true,            // faster queries
    },
  },
  { timestamps: true }
);

// ✅ Create model
const Content = mongoose.model("Content", contentSchema);

// ✅ Export default
export default Content;
