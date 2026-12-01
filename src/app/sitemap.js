import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Profile } from "@/models/Profile";

export default async function sitemap() {
  const baseUrl = (
    process.env.NEXT_PUBLIC_APP_URL || "https://pagebuild.me"
  ).replace(/\/$/, "");

  const entries = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
  ];

  try {
    await connectDB();
    const activeUsers = await User.find({
      username: { $exists: true, $ne: null },
    }).select("_id username updatedAt");

    const profiles = await Profile.find({
      userId: { $in: activeUsers.map((u) => u._id) },
    }).select("userId preferences updatedAt");

    const profileMap = new Map(
      profiles.map((p) => [p.userId.toString(), p])
    );

    for (const user of activeUsers) {
      const profile = profileMap.get(user._id.toString());
      if (profile?.preferences?.allowIndexing === false) continue;
      entries.push({
        url: `${baseUrl}/${encodeURIComponent(user.username)}`,
        lastModified: profile?.updatedAt || user.updatedAt || new Date(),
        changeFrequency: "daily",
        priority: 0.8,
      });
    }
  } catch {
    // Fallback to static root entry if DB is unavailable at build time
  }

  return entries;
}
