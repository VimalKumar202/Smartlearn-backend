import { runGroq } from "../config/groq.js";

export const generateNotes = async (req, res) => {
  try {
    const { topic } = req.body;

    const notes = await runGroq(
      `Create clear, exam-oriented study notes on "${topic}" with headings, bullet points, and examples.`,
      "You are SmartLearn AI, an expert teacher."
    );

    res.json({ success: true, notes });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
