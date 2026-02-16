import mongoose from "mongoose";

const performanceSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

  // Subjects with score
  subjects: [
    {
      name: String,
      score: Number // 0–100
    }
  ],

  weakTopics: [String], // e.g., ["Algebra", "Organic Chemistry"]
  
  updatedAt: { type: Date, default: Date.now }
});

export default mongoose.model("Performance", performanceSchema);
