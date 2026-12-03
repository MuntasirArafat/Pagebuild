import { cache } from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Profile } from "@/models/Profile";
import { Project } from "@/models/Project";
import { DEMO_PORTFOLIO } from "@/lib/demo-portfolio";

function serializeDoc(doc) {
  return JSON.parse(JSON.stringify(doc));
}

export const getCachedPublicPortfolio = cache(async (rawUsername) => {
  const clean = decodeURIComponent(rawUsername || "")
    .toLowerCase()
    .trim();

  if (!clean) {
    return { status: "not-found", username: "" };
  }

  try {
    await connectDB();
    const owner = await User.findOne({ username: clean }).select(
      "_id name image"
    );

    if (!owner && clean === "demo") {
      return {
        status: "ok",
        username: "demo",
        isOwner: false,
        passwordRequired: false,
        profile: DEMO_PORTFOLIO.profile,
        projects: DEMO_PORTFOLIO.projects,
      };
    }

    if (!owner) {
      return { status: "not-found", username: clean };
    }

    let profile = await Profile.findOne({ userId: owner._id });
    if (!profile) {
      profile = await Profile.create({
        userId: owner._id,
        username: clean,
        displayName: owner.name || clean,
        avatarUrl: owner.image || "",
      });
    } else if (profile.username !== clean) {
      profile.username = clean;
      await profile.save().catch(() => {});
    }

    const session = await getServerSession(authOptions).catch(() => null);
    const isOwner = Boolean(
      session?.user?.id && session.user.id === owner._id.toString()
    );

    const passwordRequired =
      !isOwner && Boolean(profile.pagePasswordHash);

    if (passwordRequired) {
      return {
        status: "locked",
        username: clean,
        isOwner: false,
        passwordRequired: true,
        displayName: profile.displayName || owner.name || clean,
        profile: {
          username: clean,
          displayName: profile.displayName || owner.name || clean,
          preferences: { allowIndexing: false },
        },
        projects: [],
      };
    }

    const projects = await Project.find({ userId: profile.userId }).sort({
      createdAt: -1,
    });

    const profilePlain = serializeDoc(profile);
    delete profilePlain.pagePasswordHash;
    if (!profilePlain.avatarUrl && owner.image) {
      profilePlain.avatarUrl = owner.image;
    }

    return {
      status: "ok",
      username: clean,
      isOwner,
      passwordRequired: false,
      profile: profilePlain,
      projects: serializeDoc(projects),
    };
  } catch (err) {
    console.error("getCachedPublicPortfolio error:", err);
    if (clean === "demo") {
      return {
        status: "ok",
        username: "demo",
        plan: DEMO_PORTFOLIO.plan,
        isOwner: false,
        passwordRequired: false,
        profile: DEMO_PORTFOLIO.profile,
        projects: DEMO_PORTFOLIO.projects,
      };
    }
    return { status: "error", username: clean };
  }
});
