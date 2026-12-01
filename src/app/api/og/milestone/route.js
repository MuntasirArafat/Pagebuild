import { ImageResponse } from "next/og";
import { connection } from "next/server";
import { formatCompactCount } from "@/lib/achievement-badge";

export async function GET(request) {
  await connection();

  const { searchParams } = new URL(request.url);
  const rawViews = Number.parseInt(
    searchParams.get("v") || searchParams.get("views") || "0",
    10
  );
  const todayViews =
    Number.isFinite(rawViews) && rawViews >= 0
      ? Math.min(rawViews, 100_000_000_000)
      : 0;

  const compactToday = formatCompactCount(todayViews);
  const viewWord = todayViews === 1 ? "view" : "views";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "56px",
          background:
            "radial-gradient(circle at 28% 50%, rgba(34,197,94,0.08), transparent 45%), #060708",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "390px",
            display: "flex",
            alignItems: "center",
            gap: "56px",
            padding: "48px 64px",
            borderRadius: "34px",
            border: "1.5px solid rgba(255,255,255,0.08)",
            background: "linear-gradient(135deg, #121516 0%, #0C0E0F 100%)",
          }}
        >
          {/* Green Outlined Hexagon */}
          <div
            style={{
              width: "230px",
              height: "230px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
              flexShrink: 0,
            }}
          >
            <svg
              width="224"
              height="224"
              viewBox="0 0 100 100"
              style={{ position: "absolute" }}
            >
              <path
                d="M46 6.5 Q50 4 54 6.5 L87 25.5 Q91 28 91 32.5 L91 67.5 Q91 72 87 74.5 L54 93.5 Q50 96 46 93.5 L13 74.5 Q9 72 9 67.5 L9 32.5 Q9 28 13 25.5 Z"
                fill="rgba(34,197,94,0.03)"
                stroke="#22C55E"
                strokeWidth="4.5"
              />
            </svg>
            <span
              style={{
                position: "relative",
                fontSize:
                  compactToday.length >= 5
                    ? "42px"
                    : compactToday.length >= 4
                      ? "50px"
                      : "66px",
                fontWeight: 700,
                color: "#22C55E",
                letterSpacing: "-0.02em",
              }}
            >
              {compactToday}
            </span>
          </div>

          {/* Vertical Hairline Divider */}
          <div
            style={{
              width: "1.5px",
              height: "250px",
              background: "rgba(255,255,255,0.12)",
              flexShrink: 0,
            }}
          />

          {/* Right Milestone Copy */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: "20px",
              flex: 1,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                alignSelf: "flex-start",
                padding: "10px 22px",
                borderRadius: "9999px",
                border: "1px solid rgba(34,197,94,0.18)",
                background: "rgba(34,197,94,0.08)",
              }}
            >
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                <path
                  d="M3 17L9 11L13 15L21 7"
                  stroke="#22C55E"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M15 7H21V13"
                  stroke="#22C55E"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span
                style={{
                  color: "#B4B8BC",
                  fontSize: "22px",
                  fontWeight: 500,
                }}
              >
                Milestone
              </span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <span
                style={{
                  fontSize: "68px",
                  fontWeight: 800,
                  color: "#FFFFFF",
                  letterSpacing: "-0.03em",
                  lineHeight: 1.05,
                }}
              >
                {`${compactToday} ${viewWord}`}
              </span>
              <span
                style={{
                  fontSize: "34px",
                  fontWeight: 400,
                  color: "#9CA3AF",
                }}
              >
                on your portfolio
              </span>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
