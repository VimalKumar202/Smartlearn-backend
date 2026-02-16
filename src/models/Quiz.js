import mongoose from "mongoose";

const questionSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ["MCQ", "TRUE_FALSE", "SHORT"],
    required: true
  },
  q: String,
  options: [String],       // MCQ / TRUE_FALSE
  answerIndex: Number,     // MCQ / TRUE_FALSE
  correctAnswer: String    // SHORT
});

const quizSchema = new mongoose.Schema({
  title: String,
  questions: [questionSchema],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  isAiGenerated: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

export default mongoose.model("Quiz", quizSchema);
