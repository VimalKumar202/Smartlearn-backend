import Doubt from "../models/doubt.js";

// ================= STUDENT =================

// Ask doubt
export const askDoubt = async (req, res) => {
  const doubt = await Doubt.create({
    question: req.body.question,
    student: req.user._id,
  });

  res.status(201).json(doubt);
};

// Get student's own doubts
export const getMyDoubts = async (req, res) => {
  const doubts = await Doubt.find({ student: req.user._id })
    .populate("student", "username")
    .populate("answeredBy", "username")
    .sort({ createdAt: -1 });

  res.json(doubts);
};

// Delete own doubt (answered OR not)
export const deleteMyDoubt = async (req, res) => {
  const doubt = await Doubt.findById(req.params.id);

  if (!doubt) return res.status(404).json({ message: "Not found" });

  if (doubt.student.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: "Not allowed" });
  }

  await doubt.deleteOne();
  res.json({ message: "Doubt deleted" });
};

// ================= TEACHER =================

// Get all doubts
export const getPendingDoubts = async (req, res) => {
  try {
    const doubts = await Doubt.find({ isAnswered: false })
      .populate("student", "username email")
      .sort({ createdAt: -1 });

    res.json(doubts);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch doubts" });
  }
};

// Reply to doubt


export const replyToDoubt = async (req, res) => {
  try {
    const { answer } = req.body;   // ✅ FIX
    const { id } = req.params;

    if (!answer) {
      return res.status(400).json({ message: "Answer is required" });
    }

    const doubt = await Doubt.findById(id);
    if (!doubt) {
      return res.status(404).json({ message: "Doubt not found" });
    }

    doubt.answer = answer;
    doubt.isAnswered = true;               // ✅ VERY IMPORTANT
    doubt.answeredBy = req.user._id;       // teacher id
    doubt.updatedAt = new Date();

    await doubt.save();

    res.status(200).json({
      message: "Reply sent successfully",
      doubt,
    });
  } catch (err) {
    console.error("Reply doubt error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

