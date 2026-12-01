import bcrypt from "bcryptjs";
import { connection, NextResponse } from "next/server";
import { requireAuthUser, requireSubscribedUser } from "@/lib/api-auth";
import { User } from "@/models/User";
import { Profile } from "@/models/Profile";
import { Project } from "@/models/Project";
import { AnalyticsEvent } from "@/models/AnalyticsEvent";
import { Lead } from "@/models/Lead";
import { deleteAllUserR2Objects } from "@/lib/r2";
import { sanitizeHttpUrl } from "@/lib/security";
import { validateUsername } from "@/lib/username";

const MAX_BODY_CHARS = 512 * 1024; // 512 KB cap on profile updates

function containsCustomCodeSection(sections) {
  if (!Array.isArray(sections)) return false;
  for (const sec of sections) {
    if (!sec || typeof sec !== "object") continue;
    if (sec.type === "custom-code" && sec.customHtml && String(sec.customHtml).trim()) {
      return true;
    }
    if (Array.isArray(sec.columnsData)) {
      for (const col of sec.columnsData) {
        if (containsCustomCodeSection(col)) return true;
      }
    }
    if (Array.isArray(sec.slots) && containsCustomCodeSection(sec.slots)) {
      return true;
    }
  }
  return false;
}

export async function GET() {
  await connection();
  try {
    const auth = await requireAuthUser();
    if (auth.error) return auth.error;
    const { user } = auth;

    let profile = await Profile.findOne({ userId: user._id });
    if (!profile && user.username) {
      profile = await Profile.create({
        userId: user._id,
        username: user.username,
        displayName: user.name,
        avatarUrl: user.image || "",
      });
    }

    const projects = await Project.find({ userId: user._id }).sort({
      createdAt: -1,
    });

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const monthlyViews = await AnalyticsEvent.countDocuments({
      userId: user._id,
      type: "view",
      createdAt: { $gte: startOfMonth },
    });

    const profileObj = profile ? profile.toObject() : null;
    if (profileObj) {
      profileObj.hasPagePassword = Boolean(profileObj.pagePasswordHash);
      delete profileObj.pagePasswordHash;
    }

    return NextResponse.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        emailVerified: Boolean(user.emailVerified),
        image: user.image || "",
        username: user.username || null,
        reference: user.reference || "",
      },
      usage: {
        monthlyViews,
      },
      profile: profileObj,
      projects,
    });
  } catch (err) {
    console.error("GET /api/profile error:", err);
    return NextResponse.json(
      { error: "Failed to load profile." },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    const auth = await requireSubscribedUser();
    if (auth.error) return auth.error;
    const { user } = auth;

    if (!user.username) {
      return NextResponse.json(
        { error: "Claim a username before updating your profile." },
        { status: 400 }
      );
    }

    const rawText = await request.text();
    if (rawText.length > MAX_BODY_CHARS) {
      return NextResponse.json(
        { error: "Profile payload is too large." },
        { status: 413 }
      );
    }

    const body = rawText ? JSON.parse(rawText) : {};
    const update = {};

    if (body.username !== undefined) {
      const check = validateUsername(body.username);
      if (!check.valid) {
        return NextResponse.json({ error: check.error }, { status: 400 });
      }
      const nextUsername = check.username;
      if (nextUsername !== user.username) {
        const [existingUser, existingProfile] = await Promise.all([
          User.findOne({ username: nextUsername, _id: { $ne: user._id } }).select(
            "_id"
          ),
          Profile.findOne({
            username: nextUsername,
            userId: { $ne: user._id },
          }).select("_id"),
        ]);
        if (existingUser || existingProfile) {
          return NextResponse.json(
            { error: `pagebuild.me/${nextUsername} is already taken.` },
            { status: 409 }
          );
        }
        user.username = nextUsername;
        update.username = nextUsername;
      }
    }

    if (body.displayName !== undefined) {
      update.displayName = String(body.displayName).trim().slice(0, 80);
      user.name = update.displayName || user.name;
    }
    if (body.bio !== undefined) {
      update.bio = String(body.bio).slice(0, 600);
    }
    if (body.location !== undefined) {
      update.location = String(body.location).trim().slice(0, 80);
    }
    if (body.mrr !== undefined) {
      update.mrr = String(body.mrr).trim().slice(0, 40);
    }
    if (body.reference !== undefined) {
      user.reference = String(body.reference).trim().slice(0, 80);
    }
    if (body.githubUsername !== undefined) {
      update.githubUsername = String(body.githubUsername)
        .trim()
        .replace(/^@/, "")
        .slice(0, 40);
    }
    if (body.avatarUrl !== undefined) {
      const rawAvatar = String(body.avatarUrl).trim();
      const safeAvatar = rawAvatar
        ? sanitizeHttpUrl(rawAvatar, { allowRelative: true })
        : "";
      if (rawAvatar && !safeAvatar) {
        return NextResponse.json(
          { error: "Invalid avatar URL." },
          { status: 400 }
        );
      }
      update.avatarUrl = safeAvatar;
      user.image = safeAvatar;
    }

    if (body.customOgImageUrl !== undefined) {
      const rawOg = String(body.customOgImageUrl).trim();
      update.customOgImageUrl = rawOg
        ? sanitizeHttpUrl(rawOg, { allowRelative: true })
        : "";
    }

    if (body.pagePassword !== undefined) {
      const rawPwd = String(body.pagePassword || "");
      update.pagePasswordHash = rawPwd
        ? await bcrypt.hash(rawPwd.slice(0, 128), 10)
        : "";
    }

    if (body.preferences !== undefined && typeof body.preferences === "object") {
      update.preferences = {
        showMrr: body.preferences?.showMrr !== false,
        showGithub: body.preferences?.showGithub !== false,
        allowIndexing: body.preferences?.allowIndexing !== false,
        weeklyDigest: Boolean(body.preferences?.weeklyDigest),
      };
    }

    if (body.theme !== undefined) {
      const allowedThemes = new Set([
        "indiedevs",
        "notion",
        "minimal",
        "spotlight",
        "ios-glass",
        "custom",
      ]);
      const nextTheme = String(body.theme);
      if (allowedThemes.has(nextTheme)) {
        update.theme = nextTheme;
      }
    }

    if (
      body.customThemeConfig !== undefined &&
      body.customThemeConfig &&
      typeof body.customThemeConfig === "object"
    ) {
      update.customThemeConfig = body.customThemeConfig;
    }

    if (Array.isArray(body.skills)) {
      update.skills = body.skills
        .map((s) => String(s || "").trim().slice(0, 40))
        .filter(Boolean)
        .slice(0, 60);
    }

    if (Array.isArray(body.socialLinks)) {
      const existingProfile = await Profile.findOne({ userId: user._id }).select(
        "socialLinks"
      );
      const clickByPlatform = new Map();
      for (const l of existingProfile?.socialLinks || []) {
        clickByPlatform.set(String(l.platform).toLowerCase(), l.clicks || 0);
      }

      update.socialLinks = body.socialLinks
        .slice(0, 30)
        .map((item) => {
          const platform = String(item?.platform || "").trim().slice(0, 40);
          const handle = String(item?.handle || "").trim().slice(0, 120);
          const safeUrl = sanitizeHttpUrl(item?.url || "", {
            allowMailto: true,
          });
          if (!platform || !handle) return null;
          return {
            platform,
            handle,
            url: safeUrl || "#",
            clicks: clickByPlatform.get(platform.toLowerCase()) || 0,
          };
        })
        .filter(Boolean);
    }

    if (body.cvData !== undefined && body.cvData && typeof body.cvData === "object") {
      const exp = Array.isArray(body.cvData.experience)
        ? body.cvData.experience.slice(0, 50).map((e) => ({
            id: String(e?.id || `exp-${Date.now()}`).slice(0, 64),
            role: String(e?.role || "").trim().slice(0, 100),
            company: String(e?.company || "").trim().slice(0, 100),
            companyUrl: sanitizeHttpUrl(e?.companyUrl || ""),
            imageUrl: sanitizeHttpUrl(e?.imageUrl || "", { allowRelative: true }),
            period: String(e?.period || "").trim().slice(0, 60),
            summary: String(e?.summary || "").trim().slice(0, 800),
          }))
        : [];
      const edu = Array.isArray(body.cvData.education)
        ? body.cvData.education.slice(0, 30)
        : [];
      update.cvData = {
        summary: String(body.cvData.summary || "").slice(0, 1000),
        resumeUrl: sanitizeHttpUrl(body.cvData.resumeUrl || ""),
        experience: exp,
        education: edu,
      };
    }

    let nextStep = user.onboardingStep;
    let setupCompleted = Boolean(user.profileSetupCompleted);

    if (body.skipOnboarding === true || body.onboardingStep === "done") {
      nextStep = "done";
      setupCompleted = true;
    } else if (
      body.onboardingStep === "social" ||
      body.onboardingStep === "project"
    ) {
      if (nextStep !== "done") {
        nextStep = body.onboardingStep;
      }
    } else if (
      body.bio !== undefined ||
      body.location !== undefined ||
      body.avatarUrl !== undefined ||
      body.mrr !== undefined
    ) {
      if (!nextStep || nextStep === "profile") {
        nextStep = "social";
      }
    } else if (body.socialLinks !== undefined) {
      if (nextStep === "social") {
        nextStep = "project";
      }
    }

    user.onboardingStep = nextStep;
    user.profileSetupCompleted = setupCompleted;
    await user.save();

    if (update.username) {
      await Promise.all([
        AnalyticsEvent.updateMany(
          { userId: user._id },
          { $set: { username: update.username } }
        ),
        Lead.updateMany(
          { userId: user._id },
          { $set: { username: update.username } }
        ),
      ]);
    }

    if (nextStep || body.reference !== undefined) {
      await User.collection.updateOne(
        { _id: user._id },
        {
          $set: {
            ...(nextStep
              ? {
                  onboardingStep: nextStep,
                  profileSetupCompleted: setupCompleted,
                }
              : {}),
            ...(body.reference !== undefined ? { reference: user.reference } : {}),
          },
        }
      );
    }

    const updateOps = {};
    if (Object.keys(update).length > 0) {
      updateOps.$set = update;
    }
    if (!update.username) {
      updateOps.$setOnInsert = { username: user.username };
    }

    const profile = await Profile.findOneAndUpdate(
      { userId: user._id },
      updateOps,
      { upsert: true, new: true, runValidators: true }
    );

    const profileObj = profile ? profile.toObject() : null;
    if (profileObj) {
      profileObj.hasPagePassword = Boolean(profileObj.pagePasswordHash);
      delete profileObj.pagePasswordHash;
    }

    return NextResponse.json({
      profile: profileObj,
      username: user.username,
    });
  } catch (err) {
    if (err?.code === 11000) {
      return NextResponse.json(
        { error: "That username is already taken." },
        { status: 409 }
      );
    }
    console.error("PATCH /api/profile error:", err);
    return NextResponse.json(
      { error: "Failed to update profile." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    const auth = await requireAuthUser();
    if (auth.error) return auth.error;
    const { user } = auth;

    await deleteAllUserR2Objects(user._id.toString());

    await Promise.all([
      Profile.deleteMany({ userId: user._id }),
      Project.deleteMany({ userId: user._id }),
      AnalyticsEvent.deleteMany({ userId: user._id }),
      Lead.deleteMany({ userId: user._id }),
      User.deleteOne({ _id: user._id }),
    ]);

    const res = NextResponse.json({ ok: true });
    res.cookies.set("next-auth.session-token", "", { maxAge: 0, path: "/" });
    res.cookies.set("__Secure-next-auth.session-token", "", {
      maxAge: 0,
      path: "/",
      secure: true,
    });
    return res;
  } catch (err) {
    console.error("DELETE /api/profile error:", err);
    return NextResponse.json(
      { error: "Failed to delete account." },
      { status: 500 }
    );
  }
}
