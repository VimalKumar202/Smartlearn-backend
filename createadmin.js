// createadmin.js
import dotenv from "dotenv";
dotenv.config();

import connectDB from "./src/config/db.js";
import User from "./src/models/user.js";
import bcrypt from "bcryptjs";

const run = async () => {
  await connectDB();
  const email = process.env.SUPERADMIN_EMAIL || "superadmin@smartlearn.com";
  const existing = await User.findOne({ email });
  if (existing) {
    console.log("Super admin already exists:", existing.email);
    process.exit(0);
  }

  const password = process.env.SUPERADMIN_PASS || "SuperAdmin123!";
  const hashed = await bcrypt.hash(password, 10);

  const admin = new User({
    username: "SuperAdmin",
    email,
    password: hashed,
    role: "admin",
    approved: true,
    createdByAdmin: true
  });

  await admin.save();
  console.log("✅ Super admin created:", email);
  process.exit(0);
};

run().catch(err => { console.error(err); process.exit(1); });
