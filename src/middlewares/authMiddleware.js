import jwt from "jsonwebtoken";
import User from "../models/user.js";



// ================================
// 🔐 PROTECT (JWT AUTH)
// ================================
export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Not authorized, missing token" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    // ⭐ ADMIN ALWAYS ALLOWED
    if (user.role === "admin") {
      req.user = user;
      return next();
    }

    // ⭐ TEACHER MUST BE APPROVED
    if (user.role === "teacher" && user.approved === false) {
      return res.status(403).json({ message: "Teacher is not approved yet" });
    }

    req.user = user;
    next();

  } catch (err) {
    console.error("AUTH ERROR:", err);
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

// ================================
// 👨‍🏫 TEACHER ONLY
// ================================
export const teacherOnly = (req, res, next) => {
  if (req.user && req.user.role === "teacher") {
    return next();
  }

  return res.status(403).json({
    message: "Access denied. Teachers only.",
  });
};
export const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    res.status(403).json({ message: "Admin access only" });
  }
};


// ================================
// 🎓 STUDENT ONLY
// ================================
export const studentOnly = (req, res, next) => {
  if (req.user && req.user.role === "student") {
    return next();
  }

  return res.status(403).json({
    message: "Access denied. Students only.",
  });
};


