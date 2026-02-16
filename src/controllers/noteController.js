import Note from "../models/Note.js";

export const uploadNote = async (req, res) => {
  try {
    const { title, subject } = req.body;

    const fileType = req.file.mimetype.includes("pdf")
      ? "pdf"
      : "image";

    const note = await Note.create({
      user: req.user._id,
      title,
      subject,
      fileUrl: req.file.path,
      fileType,
    });

    res.status(201).json({ success: true, note });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMyNotes = async (req, res) => {
  try {
    const notes = await Note.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    res.json(notes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const searchNotes = async (req, res) => {
  try {
    const { q } = req.query;

    const notes = await Note.find({
      user: req.user._id,
      $or: [
        { title: { $regex: q, $options: "i" } },
        { subject: { $regex: q, $options: "i" } },
      ],
    });

    res.json(notes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getNotesBySubject = async (req, res) => {
  try {
    const notes = await Note.find({
      user: req.user._id,
      subject: req.params.subject,
    });

    res.json(notes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateNote = async (req, res) => {
  try {
    const { title, subject } = req.body;

    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { title, subject },
      { new: true }
    );

    res.json(note);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteNote = async (req, res) => {
  try {
    const note = await Note.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    res.json({ success: true, message: "Note deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
