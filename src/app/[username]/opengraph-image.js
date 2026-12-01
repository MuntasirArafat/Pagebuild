import { ImageResponse } from "next/og";
import { connection } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Profile } from "@/models/Profile";
import { Project } from "@/models/Project";
import { formatMrrDisplay } from "@/lib/format-mrr";
import { DEMO_PORTFOLIO } from "@/lib/demo-portfolio";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default async function OpenGraphImage({ params }) {
  await connection();
  const { username } = await params;
  const clean = decodeURIComponent(username || "").toLowerCase().trim();
  const fallbackName = clean
    ? clean.charAt(0).toUpperCase() + clean.slice(1)
    : "Creator";

  let displayName = fallbackName;
  let bio = "Developer portfolio, projects, and experience on Pagebuild.";
  let location = "";
  let mrrText = "";
  let projectCount = 0;

  try {
    await connectDB();
    const user = await User.findOne({ username: clean }).select("_id name");

    if (!user && clean === "demo") {
      displayName = DEMO_PORTFOLIO.profile.displayName;
      bio = DEMO_PORTFOLIO.profile.bio;
      location = DEMO_PORTFOLIO.profile.location;
      mrrText = formatMrrDisplay(DEMO_PORTFOLIO.profile.mrr);
      projectCount = DEMO_PORTFOLIO.projects.length;
    } else if (user) {
      const [profile, count] = await Promise.all([
        Profile.findOne({ userId: user._id }).select(
          "displayName bio location mrr preferences pagePasswordHash"
        ),
        Project.countDocuments({ userId: user._id }),
      ]);

      if (!profile?.pagePasswordHash) {
        projectCount = count;
        displayName = profile?.displayName || user?.name || fallbackName;
        if (profile?.bio?.trim()) bio = profile.bio.trim();
        if (profile?.location?.trim()) location = profile.location.trim();
        if (profile?.preferences?.showMrr !== false && profile?.mrr) {
          mrrText = formatMrrDisplay(profile.mrr);
        }
      }
    }
  } catch {
    // Fallback to generic card if DB is unreachable
  }

  const initials = displayName.slice(0, 2).toUpperCase();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background:
            "radial-gradient(circle at 85% 15%, rgba(91,92,230,0.28), transparent 45%), #09090B",
          color: "#F4F4F5",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              fontSize: "22px",
              fontWeight: 700,
              color: "#E4E4E7",
            }}
          >
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "8px",
                background: "#5B5CE6",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "18px",
                color: "#FFFFFF",
              }}
            >
              P
            </div>
            <span>Pagebuild</span>
          </div>
          {mrrText && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                padding: "8px 16px",
                borderRadius: "999px",
                border: "1px solid rgba(16,185,129,0.4)",
                background: "rgba(16,185,129,0.12)",
                color: "#34D399",
                fontSize: "20px",
                fontWeight: 700,
              }}
            >
              {mrrText}
            </div>
          )}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "32px" }}>
          <div
            style={{
              width: "112px",
              height: "112px",
              borderRadius: "999px",
              background: "linear-gradient(135deg, #5B5CE6, #312E81)",
              border: "3px solid rgba(255,255,255,0.15)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "40px",
              fontWeight: 700,
              color: "#FFFFFF",
              flexShrink: 0,
            }}
          >
            {initials}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <div style={{ fontSize: "52px", fontWeight: 800, color: "#FFFFFF" }}>
              {displayName}
            </div>
            <div style={{ fontSize: "24px", color: "#818CF8", fontWeight: 600 }}>
              @{clean}
              {location ? ` · ${location}` : ""}
            </div>
            <div
              style={{
                fontSize: "24px",
                color: "#A1A1AA",
                maxWidth: "880px",
                lineHeight: 1.4,
              }}
            >
              {bio.length > 130 ? `${bio.slice(0, 127)}...` : bio}
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #27272A",
            paddingTop: "24px",
            fontSize: "18px",
            color: "#71717A",
          }}
        >
          <span>pagebuild.me/{clean}</span>
          <span>
            {projectCount} {projectCount === 1 ? "project" : "projects"} showcased
          </span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
