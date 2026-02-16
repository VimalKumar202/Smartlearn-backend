import mongoose from "mongoose";

const announcementSchema = new mongoose.Schema(
  {
    message: {
      type: String,
      required: true,
    },
    attachment: {
      type: String,
      default: "",
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    role: {
      type: String,
      enum: ["teacher", "admin"],
      required: true,
    },
    

    // 🔥 AUTO DELETE FIELD
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 }, // 👈 TTL INDEX
    },
  },
  { timestamps: true }
);

export default mongoose.model("Announcement", announcementSchema);
