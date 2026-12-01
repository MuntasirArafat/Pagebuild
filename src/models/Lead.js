import mongoose from "mongoose";

const LeadSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    username: { type: String, required: true, lowercase: true },
    email: { type: String, required: true, lowercase: true, trim: true },
  },
  { timestamps: true }
);

LeadSchema.index({ userId: 1, email: 1 }, { unique: true });
LeadSchema.index({ userId: 1, createdAt: -1 });

export const Lead = mongoose.models.Lead || mongoose.model("Lead", LeadSchema);
