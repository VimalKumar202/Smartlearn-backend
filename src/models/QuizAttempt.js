import mongoose from "mongoose";

const answerSchema = new mongoose.Schema({
  questionIndex: Number,
  selectedIndex: Number,   // MCQ / TRUE_FALSE
  answerText: String,      // SHORT
  isCorrect: Boolean
});

const quizAttemptSchema = new mongoose.Schema({
  quizId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Quiz"
  },
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  answers: [answerSchema],
  score: Number,
  aiFeedback: String
}, { timestamps: true });

export default mongoose.model("QuizAttempt", quizAttemptSchema);
