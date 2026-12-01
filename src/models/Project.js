import mongoose from "mongoose";

const ProjectSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    url: { type: String, default: "" },
    kind: { type: String, enum: ["url", "normal"], default: "url" },
    imageUrl: { type: String, default: "" },
    coverImageUrl: { type: String, default: "" },
    featured: { type: Boolean, default: false },
    clicks: { type: Number, default: 0 },
    upvotes: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Project =
  mongoose.models.Project || mongoose.model("Project", ProjectSchema);
