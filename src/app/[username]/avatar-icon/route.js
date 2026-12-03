import { ImageResponse } from "next/og";
import { connection } from "next/server";
import { getCachedPublicPortfolio } from "@/lib/public-profile";
import { resolveImageDataUri } from "@/lib/avatar-data-uri";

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
  const avatarDataUri = await resolveImageDataUri(data?.profile?.avatarUrl, 128);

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
            : "linear-gradient(135deg, #8CFF2F, #4EA812)",
          color: "#09090B",
          fontSize: "26px",
          fontWeight: 800,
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
