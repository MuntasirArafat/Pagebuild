import { connection, NextResponse } from "next/server";
import { requireAuthUser, requireSubscribedUser } from "@/lib/api-auth";
import { User } from "@/models/User";
import { Project } from "@/models/Project";
import { AnalyticsEvent } from "@/models/AnalyticsEvent";
import { sanitizeHttpUrl } from "@/lib/security";

function resolveFaviconUrl(rawUrl) {
  if (!rawUrl) return "";
  try {
    const normalized = rawUrl.startsWith("http")
      ? rawUrl
      : `https://${rawUrl}`;
    const { hostname } = new URL(normalized);
    return hostname
      ? `https://www.google.com/s2/favicons?domain=${hostname}&sz=128`
      : "";
  } catch {
    return "";
  }
}

function toDayKey(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function buildProjectChartStats(clickDates, totalClicks = 0) {
  const days = 14;
  const now = new Date();
  const buckets = [];
  const counts = new Map();

  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(now);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const key = toDayKey(d);
    const label = d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
    buckets.push({ key, label });
    counts.set(key, 0);
  }

  for (const ts of clickDates || []) {
    const k = toDayKey(ts);
    if (counts.has(k)) {
      counts.set(k, (counts.get(k) || 0) + 1);
    }
  }

  const daily = buckets.map((b) => counts.get(b.key) || 0);
  // 3-day rolling average series
  const areaSeries = daily.map((_, idx) => {
    const start = Math.max(0, idx - 2);
    const window = daily.slice(start, idx + 1);
    const avg = window.reduce((s, v) => s + v, 0) / window.length;
    return Number(avg.toFixed(2));
  });

  // If historical clicks exist before the 14d window and recent 14d is 0, keep scale safe
  const peak = Math.max(...areaSeries, ...daily, 0);
  const rawMax = Math.max(peak, 4);
  const step = Math.ceil(rawMax / 2);
  const maxY = step * 2;
  const yTicks = [0, step, maxY];

  const prev7 = daily.slice(0, 7).reduce((s, v) => s + v, 0);
  const last7 = daily.slice(7).reduce((s, v) => s + v, 0);
  let trendValue = "0%";
  let trendDirection = "flat";
  if (prev7 === 0 && last7 > 0) {
    trendValue = "+100%";
    trendDirection = "up";
  } else if (prev7 > 0) {
    const pct = Math.round(((last7 - prev7) / prev7) * 100);
    trendValue = `${pct > 0 ? "+" : ""}${pct}%`;
    trendDirection = pct > 0 ? "up" : pct < 0 ? "down" : "flat";
  } else if (totalClicks > 0) {
    trendValue = `${totalClicks} total`;
  }

  return {
    yTicks,
    maxY,
    dates: [
      buckets[0]?.label || "",
      buckets[Math.floor(buckets.length / 2)]?.label || "",
      buckets[buckets.length - 1]?.label || "",
    ],
    dailySeries: daily,
    areaSeries,
    trendValue,
    trendDirection,
  };
}

export async function GET() {
  await connection();
  try {
    const auth = await requireAuthUser();
    if (auth.error) return auth.error;

    const twoWeeksAgo = new Date();
    twoWeeksAgo.setHours(0, 0, 0, 0);
    twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);

    const [projects, clickEvents] = await Promise.all([
      Project.find({ userId: auth.user._id }).sort({ createdAt: -1 }),
      AnalyticsEvent.find({
        userId: auth.user._id,
        type: "click",
        projectId: { $ne: null },
        createdAt: { $gte: twoWeeksAgo },
      }).select("projectId createdAt"),
    ]);

    const clicksByProject = new Map();
    for (const ev of clickEvents) {
      if (!ev.projectId) continue;
      const pid = ev.projectId.toString();
      if (!clicksByProject.has(pid)) clicksByProject.set(pid, []);
      clicksByProject.get(pid).push(ev.createdAt);
    }

    const enriched = projects.map((p) => {
      const obj = p.toObject();
      obj.chart = buildProjectChartStats(
        clicksByProject.get(p._id.toString()),
        p.clicks || 0
      );
      return obj;
    });

    return NextResponse.json({ projects: enriched });
  } catch (err) {
    console.error("GET /api/projects error:", err);
    return NextResponse.json(
      { error: "Failed to load projects." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const auth = await requireSubscribedUser();
    if (auth.error) return auth.error;

    const body = await request.json();
    const title = String(body?.title || "").trim().slice(0, 120);
    if (!title) {
      return NextResponse.json(
        { error: "Project title is required." },
        { status: 400 }
      );
    }

    const kind = body.kind === "normal" ? "normal" : "url";
    const rawUrl = String(body?.url || "").trim();
    const url = kind === "url" && rawUrl ? sanitizeHttpUrl(rawUrl) : "";
    if (kind === "url" && rawUrl && !url) {
      return NextResponse.json(
        { error: "Please enter a valid http(s) project URL." },
        { status: 400 }
      );
    }

    const safeImage = body?.imageUrl
      ? sanitizeHttpUrl(body.imageUrl, { allowRelative: true })
      : "";
    const safeCover = body?.coverImageUrl
      ? sanitizeHttpUrl(body.coverImageUrl, { allowRelative: true })
      : "";

    const imageUrl =
      safeImage || (kind === "url" ? resolveFaviconUrl(url) : "");

    const project = await Project.create({
      userId: auth.user._id,
      title,
      description: String(body?.description || "").trim().slice(0, 500),
      url,
      kind,
      imageUrl,
      coverImageUrl: safeCover,
      featured: Boolean(body?.featured),
    });

    if (
      body.completeOnboarding === true ||
      auth.user.onboardingStep === "project"
    ) {
      await User.collection.updateOne(
        { _id: auth.user._id },
        {
          $set: {
            onboardingStep: "done",
            profileSetupCompleted: true,
          },
        }
      );
    }

    const obj = project.toObject();
    obj.chart = buildProjectChartStats([], 0);

    return NextResponse.json({ project: obj }, { status: 201 });
  } catch (err) {
    console.error("POST /api/projects error:", err);
    return NextResponse.json(
      { error: "Failed to create project." },
      { status: 500 }
    );
  }
}
