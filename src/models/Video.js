import mongoose from "mongoose";

const videoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    youtubeUrl: {
      type: String,
      required: true,
    },

    subject: {
      type: String,
      index: true, // helps search/filter
    },

    description: {
      type: String,
    },

    // 🔑 Teacher reference
    teacherId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },


    // ✅ Status control
    status: {
      type: String,
      enum: ["published", "draft"],
      default: "published",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Video", videoSchema);
