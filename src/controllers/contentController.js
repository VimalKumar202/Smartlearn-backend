import Content from "../models/Content.js";


export const uploadContent = async (req, res) => {
  try {
    const { title, subject, contentType } = req.body;

    if (!title || !contentType || !req.file) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const content = await Content.create({
      title,
      contentType,
      subject,
      fileUrl: req.file.path,
      uploadedBy: req.user._id,
      
    });

    res.status(201).json(content);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Upload failed" });
  }
};



export const getMyContent = async (req, res) => {
  try {
    const content = await Content.find({
      uploadedBy: req.user._id,
    }).sort({ createdAt: -1 });

    res.status(200).json(content);
  } catch (error) {
    res.status(500).json({
      message: "Failed to load content",
      error: error.message,
    });
  }
};


export const getAllContent = async (req, res) => {
  const data = await Content.find();
  res.json(data);
};





/* ===============================
   UPDATE CONTENT
================================ */
export const updateContent = async (req, res) => {
  try {
    const content = await Content.findById(req.params.id);

    if (!content) {
      return res.status(404).json({ message: "Content not found" });
    }

    // 🔐 Ownership check
    if (content.uploadedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not allowed" });
    }

    // ✏️ Update fields
    content.title = req.body.title;
    content.subject = req.body.subject;
    content.contentType = req.body.contentType;

    // 📎 Replace file ONLY if new file uploaded
    if (req.file) {
      content.fileUrl = req.file.path;
    }

    await content.save();

    res.json({
      message: "Content updated successfully",
      content,
    });
  } catch (error) {
    console.error("UPDATE ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};


/* ===============================
   DELETE CONTENT
================================ */
export const deleteContent = async (req, res) => {
  try {
    const content = await Content.findById(req.params.id);

    if (!content) {
      return res.status(404).json({ message: "Content not found" });
    }

    // 🔐 OWNER CHECK
    if (content.uploadedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not allowed" });
    }

    await content.deleteOne();
    res.json({ message: "Content deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
