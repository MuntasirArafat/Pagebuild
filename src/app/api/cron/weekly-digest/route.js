import { connection, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Profile } from "@/models/Profile";
import { AnalyticsEvent } from "@/models/AnalyticsEvent";
import { getCanonicalAppUrl } from "@/lib/security";
import { sendWeeklyDigestEmails } from "@/lib/mail";

export async function GET(request) {
  await connection();
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization") || "";
  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();

    const optedInProfiles = await Profile.find({
      "preferences.weeklyDigest": true,
    }).select("userId username displayName");

    if (optedInProfiles.length === 0) {
      return NextResponse.json({ ok: true, sent: 0 });
    }

    const userIds = optedInProfiles.map((p) => p.userId);
    const activeUsers = await User.find({
      _id: { $in: userIds },
    }).select("_id email name username");

    const userMap = new Map(activeUsers.map((u) => [u._id.toString(), u]));
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const appUrl = getCanonicalAppUrl();

    const digests = [];
    for (const prof of optedInProfiles) {
      const user = userMap.get(prof.userId.toString());
      if (!user?.email || !user.username) continue;

      const events = await AnalyticsEvent.find({
        userId: user._id,
        createdAt: { $gte: sevenDaysAgo },
      }).select("type referrer");

      let views = 0;
      let clicks = 0;
      const refCounts = new Map();
      for (const ev of events) {
        if (ev.type === "view") {
          views += 1;
          const ref = (ev.referrer || "direct").toLowerCase();
          refCounts.set(ref, (refCounts.get(ref) || 0) + 1);
        } else if (ev.type === "click") {
          clicks += 1;
        }
      }

      let topSource = "direct";
      let maxRef = 0;
      for (const [domain, count] of refCounts.entries()) {
        if (count > maxRef) {
          maxRef = count;
          topSource = domain;
        }
      }

      digests.push({
        to: user.email,
        name: prof.displayName || user.name,
        username: user.username,
        views,
        clicks,
        topSource,
        dashboardUrl: `${appUrl}/dashboard`,
      });
    }

    const result = await sendWeeklyDigestEmails(digests);
    return NextResponse.json({
      ok: true,
      sent: digests.length,
      queued: result?.queued ?? digests.length,
    });
  } catch (err) {
    console.error("GET /api/cron/weekly-digest error:", err);
    return NextResponse.json(
      { error: "Failed to run weekly digest." },
      { status: 500 }
    );
  }
}
