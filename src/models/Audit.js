import mongoose from "mongoose";

const auditSchema = new mongoose.Schema(
  {
    actorId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    actorRole: String,
    action: String,
    targetId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    details: mongoose.Schema.Types.Mixed,
  },
  { timestamps: true }
);

// ✅ SAFE EXPORT
const Audit = mongoose.models.Audit || mongoose.model("Audit", auditSchema);
export default Audit;
