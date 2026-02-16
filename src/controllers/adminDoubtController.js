import Doubt from "../models/doubt.js";

export const getDoubtAnalytics = async (req, res) => {
  try {
    const total = await Doubt.countDocuments();
    const answered = await Doubt.countDocuments({ isAnswered: true });
    const pending = await Doubt.countDocuments({ isAnswered: false });

    res.status(200).json({ total, answered, pending });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getAllDoubtsAdmin = async (req, res) => {
  try {
    const doubts = await Doubt.find()
      .populate("student", "username email")
      .sort({ createdAt: -1 });

    res.status(200).json(doubts);
  } catch (err) {
    console.error("Get doubts error:", err);
    res.status(500).json({ message: err.message });
  }
};

export const deleteDoubtAdmin = async (req, res) => {
  try {
    await Doubt.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Doubt deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
