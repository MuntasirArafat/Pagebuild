import { connection, NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/api-auth";
import { AnalyticsEvent } from "@/models/AnalyticsEvent";
import { Project } from "@/models/Project";
import { Profile } from "@/models/Profile";
import { formatCompactCount } from "@/lib/achievement-badge";

function inferReferrerType(domain) {
  const lower = (domain || "").toLowerCase();
  if (lower === "direct") return "direct";
  if (lower.includes("x.com") || lower.includes("twitter.com")) return "x";
  if (lower.includes("instagram")) return "instagram";
  if (lower.includes("youtube") || lower.includes("youtu.be")) return "youtube";
  if (lower.includes("github")) return "github";
  if (lower.includes("google")) return "google";
  if (lower.includes("facebook") || lower.includes("fb.com")) return "facebook";
  return "globe";
}

function formatDayLabel(date) {
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function formatMonthLabel(date) {
  return date.toLocaleDateString("en-US", { month: "short" });
}

function buildNiceScale(maxValue) {
  const rawMax = Math.max(maxValue, 4);
  const step = Math.ceil(rawMax / 4);
  const maxY = step * 4;
  return {
    maxY,
    ticks: [0, step, step * 2, step * 3, maxY],
  };
}

function toLocalDateKey(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function buildDailySeries(events, days, tickInterval = 1) {
  const now = new Date();
  const buckets = [];
  const counts = new Map();

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const key = toLocalDateKey(d);
    buckets.push({
      key,
      label: formatDayLabel(d),
      showTick: i === 0 || i === days - 1 || i % tickInterval === 0,
    });
    counts.set(key, 0);
  }

  for (const ev of events) {
    const key = toLocalDateKey(ev.createdAt);
    if (counts.has(key)) {
      counts.set(key, counts.get(key) + 1);
    }
  }

  const data = buckets.map((b) => ({
    label: b.label,
    value: counts.get(b.key) || 0,
    showTick: b.showTick,
  }));
  const maxVal = Math.max(...data.map((d) => d.value), 0);
  const { maxY, ticks } = buildNiceScale(maxVal);

  return {
    maxY,
    ticks,
    startDate: buckets[0]?.label || "",
    endDate: buckets[buckets.length - 1]?.label || "",
    data,
  };
}

function buildYearlySeries(events) {
  const now = new Date();
  const buckets = [];
  const counts = new Map();

  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    buckets.push({
      key,
      label: formatMonthLabel(d),
      showTick: true,
    });
    counts.set(key, 0);
  }

  for (const ev of events) {
    const d = new Date(ev.createdAt);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    if (counts.has(key)) {
      counts.set(key, counts.get(key) + 1);
    }
  }

  const data = buckets.map((b) => ({
    label: b.label,
    value: counts.get(b.key) || 0,
    showTick: b.showTick,
  }));
  const maxVal = Math.max(...data.map((d) => d.value), 0);
  const { maxY, ticks } = buildNiceScale(maxVal);

  return {
    maxY,
    ticks,
    startDate: buckets[0]?.label || "",
    endDate: buckets[buckets.length - 1]?.label || "",
    data,
  };
}

export async function GET() {
  await connection();
  try {
    const auth = await requireAuthUser();
    if (auth.error) return auth.error;
    const { user } = auth;

    const yearAgo = new Date();
    yearAgo.setFullYear(yearAgo.getFullYear() - 1);
    yearAgo.setDate(1);
    yearAgo.setHours(0, 0, 0, 0);

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [viewEvents, totalViews, totalClicks, todayViews, projects, profile] =
      await Promise.all([
        AnalyticsEvent.find({
          userId: user._id,
          type: "view",
          createdAt: { $gte: yearAgo },
        }).select("referrer createdAt"),
        AnalyticsEvent.countDocuments({ userId: user._id, type: "view" }),
        AnalyticsEvent.countDocuments({ userId: user._id, type: "click" }),
        AnalyticsEvent.countDocuments({
          userId: user._id,
          type: "view",
          createdAt: { $gte: startOfToday },
        }),
        Project.find({ userId: user._id }).select("clicks"),
        Profile.findOne({ userId: user._id }).select("socialLinks"),
      ]);

    const projectClicksSum = projects.reduce(
      (sum, p) => sum + (p.clicks || 0),
      0
    );
    const socialClicksSum = Array.isArray(profile?.socialLinks)
      ? profile.socialLinks.reduce((sum, s) => sum + (s.clicks || 0), 0)
      : 0;
    const effectiveClicks = Math.max(
      totalClicks,
      projectClicksSum + socialClicksSum
    );

    const referrerCounts = new Map();
    for (const ev of viewEvents) {
      const raw = (ev.referrer || "direct").toLowerCase();
      const domain =
        raw === "localhost" || raw === "127.0.0.1" || raw === "direct"
          ? "direct"
          : raw;
      referrerCounts.set(domain, (referrerCounts.get(domain) || 0) + 1);
    }

    const topReferrers = Array.from(referrerCounts.entries())
      .map(([domain, visits]) => ({
        domain,
        type: inferReferrerType(domain),
        visits,
      }))
      .sort((a, b) => {
        if (b.visits !== a.visits) return b.visits - a.visits;
        if (a.domain === "direct") return -1;
        if (b.domain === "direct") return 1;
        return a.domain.localeCompare(b.domain);
      });

    const visitsByRange = {
      "7D": buildDailySeries(viewEvents, 7, 1),
      "2W": buildDailySeries(viewEvents, 14, 2),
      "1M": buildDailySeries(viewEvents, 30, 5),
      "1Y": buildYearlySeries(viewEvents),
    };

    const kpis = [
      {
        id: "views",
        label: "Total views",
        value: formatCompactCount(totalViews),
        icon: "eye",
      },
      {
        id: "sources",
        label: "Unique sources",
        value: formatCompactCount(topReferrers.length),
        icon: "source",
      },
      {
        id: "clicks",
        label: "Total clicks",
        value: formatCompactCount(effectiveClicks),
        icon: "laptop",
      },
      {
        id: "projects",
        label: "Active projects",
        value: formatCompactCount(projects.length),
        icon: "chrome",
      },
    ];

    return NextResponse.json({
      username: user.username || "",
      todayViews,
      kpis,
      visitsByRange,
      topReferrers,
    });
  } catch (err) {
    console.error("GET /api/analytics error:", err);
    return NextResponse.json(
      { error: "Failed to load analytics." },
      { status: 500 }
    );
  }
}
