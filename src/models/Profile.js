import mongoose from "mongoose";

const SocialLinkSchema = new mongoose.Schema(
  {
    platform: { type: String, required: true },
    handle: { type: String, required: true },
    url: { type: String, default: "#" },
    clicks: { type: Number, default: 0 },
  },
  { _id: true }
);

const ProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    displayName: { type: String, default: "" },
    bio: { type: String, default: "" },
    location: { type: String, default: "" },
    avatarUrl: { type: String, default: "" },
    customOgImageUrl: { type: String, default: "" },
    pagePasswordHash: { type: String, default: "" },
    mrr: { type: String, default: "" },
    githubUsername: { type: String, default: "" },
    preferences: {
      type: mongoose.Schema.Types.Mixed,
      default: {
        showMrr: true,
        showGithub: true,
        allowIndexing: true,
        weeklyDigest: false,
      },
    },
    theme: {
      type: String,
      enum: [
        "indiedevs",
        "notion",
        "minimal",
        "spotlight",
        "ios-glass",
        "custom",
      ],
      default: "indiedevs",
    },
    customThemeConfig: { type: mongoose.Schema.Types.Mixed, default: {} },
    skills: { type: [String], default: [] },
    socialLinks: { type: [SocialLinkSchema], default: [] },
    cvData: {
      type: mongoose.Schema.Types.Mixed,
      default: { summary: "", resumeUrl: "", experience: [], education: [] },
    },
    customDomain: {
      domain: { type: String, default: "" },
      verified: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

ProfileSchema.index(
  { "customDomain.domain": 1 },
  {
    unique: true,
    partialFilterExpression: { "customDomain.domain": { $gt: "" } },
  }
);

export const Profile =
  mongoose.models.Profile || mongoose.model("Profile", ProfileSchema);
