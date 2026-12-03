import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connection, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Profile } from "@/models/Profile";
import { Project } from "@/models/Project";
import { AnalyticsEvent } from "@/models/AnalyticsEvent";
import { Lead } from "@/models/Lead";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { hashClientIp, isBotUserAgent } from "@/lib/security";
import { DEMO_PORTFOLIO } from "@/lib/demo-portfolio";

const VIEW_DEDUPE_WINDOW_MS = 5 * 1000; // 5s guard against double-mounts/reloads
const CLICK_DEDUPE_WINDOW_MS = 2 * 1000; // 2s guard against accidental double-clicks
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function GET(request, { params }) {
  await connection();
  try {
    const ip = getClientIp(request);
    const rl = checkRateLimit(`pub:get:${ip}`, {
      limit: 90,
      windowMs: 60_000,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many requests." },
        { status: 429 }
      );
    }

    const { username } = await params;
    const clean = String(username || "").toLowerCase().trim();
    const { searchParams } = new URL(request.url);
    const checkOnly = searchParams.get("check") === "1";
    const isPreview = searchParams.get("preview") === "1";

    await connectDB();

    const owner = await User.findOne({ username: clean }).select("name image");

    // Built-in /demo fallback when no DB user owns "demo"
    if (!owner && clean === "demo") {
      if (checkOnly) {
        return NextResponse.json({
          notFound: false,
          inactive: false,
          username: "demo",
        });
      }
      return NextResponse.json({
        ...DEMO_PORTFOLIO,
        isDemoFallback: true,
      });
    }

    if (!owner) {
      if (checkOnly) {
        return NextResponse.json({
          notFound: true,
          inactive: false,
          username: clean,
        });
      }
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    if (checkOnly) {
      return NextResponse.json({
        notFound: false,
        inactive: false,
        username: clean,
      });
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

    // Optional portfolio password protection
    const requiresPassword = Boolean(profile.pagePasswordHash);

    if (requiresPassword) {
      const suppliedPassword = request.headers.get("x-page-password") || "";
      const unlocked = suppliedPassword
        ? await bcrypt.compare(suppliedPassword, profile.pagePasswordHash)
        : false;
      if (!unlocked) {
        return NextResponse.json({
          passwordRequired: true,
          displayName: profile.displayName || owner.name || clean,
          username: clean,
        });
      }
    }

    const projects = await Project.find({ userId: profile.userId }).sort({
      createdAt: -1,
    });

    // Bot & ?preview=1 filtering + short anti-double-mount dedupe
    const userAgent = request.headers.get("user-agent") || "";
    const session = isPreview ? await getServerSession(authOptions) : null;
    const isOwnerPreview = Boolean(
      isPreview && session?.user?.id === owner._id.toString()
    );

    if (!isOwnerPreview && !isBotUserAgent(userAgent)) {
      const ipHash = hashClientIp(ip);
      const existingView = await AnalyticsEvent.findOne({
        userId: profile.userId,
        type: "view",
        ip: ipHash,
        createdAt: { $gte: new Date(Date.now() - VIEW_DEDUPE_WINDOW_MS) },
      }).select("_id");

      if (!existingView) {
        const rawRef = searchParams.get("ref") || "";
        const reqHost = new URL(request.url).hostname
          .replace(/^www\./, "")
          .toLowerCase();
        let referrer = "direct";
        try {
          if (rawRef) {
            const refHost = new URL(rawRef).hostname
              .replace(/^www\./, "")
              .toLowerCase();
            if (
              refHost &&
              refHost !== reqHost &&
              refHost !== "localhost" &&
              refHost !== "127.0.0.1"
            ) {
              referrer = refHost;
            }
          }
        } catch {
          referrer = "direct";
        }

        await AnalyticsEvent.create({
          userId: profile.userId,
          username: clean,
          type: "view",
          referrer,
          ip: ipHash,
        });
      }
    }

    const ipHashForUpvotes = hashClientIp(ip);
    const upvotedEvents = await AnalyticsEvent.find({
      userId: profile.userId,
      type: "upvote",
      ip: ipHashForUpvotes,
    }).select("projectId");
    const upvotedProjectIds = upvotedEvents
      .map((ev) => (ev.projectId ? String(ev.projectId) : null))
      .filter(Boolean);

    const safeProfile = profile.toObject();
    delete safeProfile.pagePasswordHash;
    if (!safeProfile.avatarUrl && owner.image) {
      safeProfile.avatarUrl = owner.image;
    }

    return NextResponse.json({
      isOwnerPreview: Boolean(
        isPreview && session?.user?.id === owner._id.toString()
      ),
      upvotedProjectIds,
      profile: safeProfile,
      projects,
    });
  } catch (err) {
    console.error("GET /api/public/[username] error:", err);
    return NextResponse.json(
      { error: "Failed to load public portfolio." },
      { status: 500 }
    );
  }
}

export async function POST(request, { params }) {
  try {
    const ip = getClientIp(request);
    const rl = checkRateLimit(`pub:post:${ip}`, {
      limit: 40,
      windowMs: 60_000,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        { ok: false, error: "Too many requests." },
        { status: 429 }
      );
    }

    const { username } = await params;
    const clean = String(username || "").toLowerCase().trim();
    const body = await request.json().catch(() => ({}));

    await connectDB();

    const owner = await User.findOne({ username: clean }).select("_id");

    if (!owner && clean === "demo") {
      return NextResponse.json({ ok: true, isDemoFallback: true });
    }

    if (!owner) {
      return NextResponse.json({ ok: false }, { status: 404 });
    }

    // Newsletter / Email Contact lead capture (P1.10)
    if (body.action === "subscribe") {
      const subEmail = String(body.email || "").toLowerCase().trim();
      if (!EMAIL_REGEX.test(subEmail)) {
        return NextResponse.json(
          { ok: false, error: "Valid email is required." },
          { status: 400 }
        );
      }
      await Lead.findOneAndUpdate(
        { userId: owner._id, email: subEmail },
        {
          $setOnInsert: {
            userId: owner._id,
            username: clean,
            email: subEmail,
          },
        },
        { upsert: true }
      );
      return NextResponse.json({ ok: true });
    }

    // Strict type validation to block NoSQL operator injection (SEC-07)
    const projectId =
      typeof body.projectId === "string" &&
      mongoose.Types.ObjectId.isValid(body.projectId)
        ? body.projectId
        : null;
    const socialPlatform =
      typeof body.socialPlatform === "string"
        ? body.socialPlatform.trim().slice(0, 64)
        : null;
    const action =
      body.action === "upvote"
        ? "upvote"
        : body.action === "unupvote"
          ? "unupvote"
          : "click";
    const ipHash = hashClientIp(ip);

    if (action === "upvote" && projectId) {
      const existingUpvote = await AnalyticsEvent.findOne({
        userId: owner._id,
        type: "upvote",
        projectId,
        ip: ipHash,
      }).select("_id");
      if (existingUpvote) {
        return NextResponse.json({ ok: true, alreadyUpvoted: true });
      }

      const updatedProj = await Project.findOneAndUpdate(
        { _id: projectId, userId: owner._id },
        { $inc: { upvotes: 1 } },
        { new: true }
      );
      if (updatedProj) {
        await AnalyticsEvent.create({
          userId: owner._id,
          username: clean,
          type: "upvote",
          referrer: "portfolio",
          ip: ipHash,
          projectId,
        });
      }
      return NextResponse.json({
        ok: true,
        upvotes: updatedProj?.upvotes ?? 0,
      });
    }

    if (action === "unupvote" && projectId) {
      const removed = await AnalyticsEvent.deleteMany({
        userId: owner._id,
        type: "upvote",
        projectId,
        ip: ipHash,
      });
      let updatedProj = null;
      if (removed.deletedCount > 0) {
        updatedProj = await Project.findOneAndUpdate(
          { _id: projectId, userId: owner._id, upvotes: { $gt: 0 } },
          { $inc: { upvotes: -1 } },
          { new: true }
        );
      }
      return NextResponse.json({
        ok: true,
        upvotes: updatedProj?.upvotes,
      });
    }

    if (projectId) {
      const targetProj = await Project.findOne({
        _id: projectId,
        userId: owner._id,
      }).select("url");
      const hasValidUrl = Boolean(
        targetProj?.url && String(targetProj.url).trim()
      );

      if (!hasValidUrl) {
        return NextResponse.json({ ok: true, skippedNoUrl: true });
      }

      const recentClick = await AnalyticsEvent.findOne({
        userId: owner._id,
        type: "click",
        projectId,
        ip: ipHash,
        createdAt: { $gte: new Date(Date.now() - CLICK_DEDUPE_WINDOW_MS) },
      }).select("_id");

      if (!recentClick) {
        const updatedProj = await Project.findOneAndUpdate(
          { _id: projectId, userId: owner._id },
          { $inc: { clicks: 1 } },
          { new: true }
        );
        if (updatedProj) {
          await AnalyticsEvent.create({
            userId: owner._id,
            username: clean,
            type: "click",
            referrer: "portfolio",
            ip: ipHash,
            projectId,
          });
        }
      }
    }

    if (socialPlatform) {
      const recentSocial = await AnalyticsEvent.findOne({
        userId: owner._id,
        type: "click",
        referrer: `social:${socialPlatform.toLowerCase()}`,
        ip: ipHash,
        createdAt: { $gte: new Date(Date.now() - CLICK_DEDUPE_WINDOW_MS) },
      }).select("_id");

      if (!recentSocial) {
        const profile = await Profile.findOne({ userId: owner._id }).select(
          "socialLinks"
        );
        const targetLower = socialPlatform.toLowerCase();
        const idx = Array.isArray(profile?.socialLinks)
          ? profile.socialLinks.findIndex(
              (s) => String(s?.platform || "").toLowerCase() === targetLower
            )
          : -1;
        if (idx >= 0) {
          profile.socialLinks[idx].clicks =
            (profile.socialLinks[idx].clicks || 0) + 1;
          profile.markModified("socialLinks");
          await profile.save();
        }
        await AnalyticsEvent.create({
          userId: owner._id,
          username: clean,
          type: "click",
          referrer: `social:${targetLower}`,
          ip: ipHash,
        });
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("POST /api/public/[username] error:", err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
