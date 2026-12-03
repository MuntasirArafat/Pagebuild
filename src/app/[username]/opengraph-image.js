import { ImageResponse } from "next/og";
import { connection } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Profile } from "@/models/Profile";
import { Project } from "@/models/Project";
import { formatMrrDisplay } from "@/lib/format-mrr";
import { DEMO_PORTFOLIO } from "@/lib/demo-portfolio";
import { resolveImageDataUri } from "@/lib/avatar-data-uri";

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
  let rawAvatarUrl = "";

  try {
    await connectDB();
    const user = await User.findOne({ username: clean }).select(
      "_id name image"
    );

    if (!user && clean === "demo") {
      displayName = DEMO_PORTFOLIO.profile.displayName;
      bio = DEMO_PORTFOLIO.profile.bio;
      location = DEMO_PORTFOLIO.profile.location;
      rawAvatarUrl = DEMO_PORTFOLIO.profile.avatarUrl || "";
      mrrText = formatMrrDisplay(DEMO_PORTFOLIO.profile.mrr);
      projectCount = DEMO_PORTFOLIO.projects.length;
    } else if (user) {
      const [profile, count] = await Promise.all([
        Profile.findOne({ userId: user._id }).select(
          "displayName bio location avatarUrl mrr preferences pagePasswordHash"
        ),
        Project.countDocuments({ userId: user._id }),
      ]);

      if (!profile?.pagePasswordHash) {
        projectCount = count;
        displayName = profile?.displayName || user?.name || fallbackName;
        rawAvatarUrl = profile?.avatarUrl || user?.image || "";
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

  const [avatarDataUri, brandIconUri] = await Promise.all([
    resolveImageDataUri(rawAvatarUrl, 280),
    resolveImageDataUri("/brand-icon.png", 72),
  ]);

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
            "radial-gradient(circle at 85% 15%, rgba(140,255,47,0.16), transparent 45%), #050505",
          color: "#F4F4F5",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top bar */}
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
              color: "#FFFFFF",
            }}
          >
            {brandIconUri ? (
              <img
                src={brandIconUri}
                alt="Pagebuild"
                width={36}
                height={36}
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "8px",
                  objectFit: "cover",
                }}
              />
            ) : (
              <div
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "8px",
                  background: "#8CFF2F",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "18px",
                  fontWeight: 800,
                  color: "#09090B",
                }}
              >
                P
              </div>
            )}
            <span>Pagebuild</span>
          </div>
          {mrrText && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                padding: "8px 16px",
                borderRadius: "999px",
                border: "1px solid rgba(140,255,47,0.35)",
                background: "rgba(140,255,47,0.12)",
                color: "#8CFF2F",
                fontSize: "20px",
                fontWeight: 700,
              }}
            >
              {mrrText}
            </div>
          )}
        </div>

        {/* User photo + bio */}
        <div style={{ display: "flex", alignItems: "center", gap: "36px" }}>
          <div
            style={{
              width: "148px",
              height: "148px",
              borderRadius: "999px",
              overflow: "hidden",
              background: avatarDataUri
                ? "#18181B"
                : "linear-gradient(135deg, #8CFF2F, #4EA812)",
              border: "3px solid rgba(255,255,255,0.16)",
              boxShadow: "0 16px 40px rgba(0,0,0,0.5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "48px",
              fontWeight: 800,
              color: "#09090B",
              flexShrink: 0,
            }}
          >
            {avatarDataUri ? (
              <img
                src={avatarDataUri}
                alt={displayName}
                width={148}
                height={148}
                style={{
                  width: "148px",
                  height: "148px",
                  objectFit: "cover",
                  borderRadius: "999px",
                }}
              />
            ) : (
              initials
            )}
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "10px",
              maxWidth: "860px",
            }}
          >
            <div
              style={{
                fontSize: "52px",
                fontWeight: 800,
                color: "#FFFFFF",
                lineHeight: 1.1,
              }}
            >
              {displayName}
            </div>
            <div style={{ fontSize: "24px", color: "#8CFF2F", fontWeight: 600 }}>
              @{clean}
              {location ? ` · ${location}` : ""}
            </div>
            <div
              style={{
                fontSize: "24px",
                color: "#A1A1AA",
                maxWidth: "860px",
                lineHeight: 1.4,
              }}
            >
              {bio.length > 130 ? `${bio.slice(0, 127)}...` : bio}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #1F1F23",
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
