import Content from "../models/Content.js";

export const getStudentMaterials = async (req, res) => {
  try {
    // all teacher uploaded content
    const materials = await Content.find()
      .populate("uploadedBy", "username email role")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, materials });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};