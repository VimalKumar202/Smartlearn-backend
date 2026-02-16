import mongoose from "mongoose";

const doubtSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: true,
    },

    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    answer: {
      type: String,
      default: "",
    },

    answeredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    isAnswered: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Doubt", doubtSchema);
