import fs from "fs/promises";
import path from "path";
import { ImageResponse } from "next/og";
import { connection } from "next/server";
import { getCachedPublicPortfolio } from "@/lib/public-profile";

const MIME_BY_EXT = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

async function resolveAvatarDataUri(avatarUrl) {
  const cleanUrl = String(avatarUrl || "").trim();
  if (!cleanUrl) return null;

  try {
    if (cleanUrl.startsWith("/")) {
      const publicDir = path.resolve(process.cwd(), "public");
      const targetPath = path.resolve(publicDir, cleanUrl.replace(/^\/+/, ""));
      if (!targetPath.startsWith(publicDir + path.sep)) return null;

      const ext = path.extname(targetPath).toLowerCase();
      const mime = MIME_BY_EXT[ext];
      if (!mime) return null;

      const buf = await fs.readFile(targetPath);
      return `data:${mime};base64,${buf.toString("base64")}`;
    }

    if (cleanUrl.startsWith("https://")) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 2500);
      const res = await fetch(cleanUrl, { signal: controller.signal });
      clearTimeout(timeout);
      if (!res.ok) return null;

      const contentType = (res.headers.get("content-type") || "")
        .split(";")[0]
        .trim()
        .toLowerCase();
      if (!contentType.startsWith("image/") || contentType === "image/svg+xml") {
        return null;
      }
      const arr = await res.arrayBuffer();
      if (arr.byteLength > 5 * 1024 * 1024) return null;
      return `data:${contentType};base64,${Buffer.from(arr).toString("base64")}`;
    }
  } catch {
    return null;
  }

  return null;
}

export async function GET(_request, { params }) {
  await connection();
  const { username } = await params;
  const clean = decodeURIComponent(username || "").toLowerCase().trim();
  const fallbackName = clean
    ? clean.charAt(0).toUpperCase() + clean.slice(1)
    : "P";

  const data = await getCachedPublicPortfolio(clean);
  const displayName =
    data?.profile?.displayName || data?.displayName || fallbackName;
  const initials = displayName.slice(0, 2).toUpperCase();
  const avatarDataUri = await resolveAvatarDataUri(data?.profile?.avatarUrl);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: "999px",
          overflow: "hidden",
          background: avatarDataUri
            ? "transparent"
            : "linear-gradient(135deg, #5B5CE6, #312E81)",
          color: "#FFFFFF",
          fontSize: "26px",
          fontWeight: 700,
          fontFamily: "sans-serif",
        }}
      >
        {avatarDataUri ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={avatarDataUri}
            alt={displayName}
            width={64}
            height={64}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              borderRadius: "999px",
            }}
          />
        ) : (
          initials
        )}
      </div>
    ),
    {
      width: 64,
      height: 64,
    }
  );
}
