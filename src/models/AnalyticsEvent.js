import mongoose from "mongoose";

const AnalyticsEventSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    username: { type: String, required: true, lowercase: true },
    type: { type: String, enum: ["view", "click", "upvote"], required: true },
    referrer: { type: String, default: "direct" },
    ip: { type: String, default: "" },
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      default: null,
    },
  },
  { timestamps: true }
);

AnalyticsEventSchema.index({ userId: 1, type: 1, createdAt: -1 });
AnalyticsEventSchema.index({
  userId: 1,
  type: 1,
  projectId: 1,
  ip: 1,
  createdAt: -1,
});
AnalyticsEventSchema.index({ userId: 1, type: 1, ip: 1, createdAt: -1 });

export const AnalyticsEvent =
  mongoose.models.AnalyticsEvent ||
  mongoose.model("AnalyticsEvent", AnalyticsEventSchema);
