import { connection } from "next/server";
import { MilestoneRedirect } from "@/components/milestone-redirect";

function sanitizeParams(searchParams) {
  const rawUser = String(searchParams?.u || "creator")
    .toLowerCase()
    .replace(/[^a-z0-9_.]/g, "")
    .slice(0, 32);
  const username = rawUser || "creator";

  const rawViews = Number.parseInt(String(searchParams?.v || "0"), 10);
  const views =
    Number.isFinite(rawViews) && rawViews >= 0
      ? Math.min(rawViews, 100_000_000_000)
      : 0;

  const rawTotal = Number.parseInt(
    String(searchParams?.t || views).replace(/,/g, ""),
    10
  );
  const total =
    Number.isFinite(rawTotal) && rawTotal >= 0
      ? Math.min(rawTotal, 100_000_000_000)
      : views;

  return { username, views, total };
}

export async function generateMetadata({ searchParams }) {
  await connection();
  const resolved = await searchParams;
  const { username, views, total } = sanitizeParams(resolved);
  const viewWord = views === 1 ? "view" : "views";
  const title = `@${username} hit ${views.toLocaleString()} ${viewWord} today on Pagebuild`;
  const description = `Portfolio traffic milestone: ${views.toLocaleString()} ${viewWord} today (${total.toLocaleString()} total views).`;
  const ogImageUrl = `/api/og/milestone?u=${encodeURIComponent(username)}&v=${views}&t=${total}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

export default async function MilestonePage({ searchParams }) {
  await connection();
  const resolved = await searchParams;
  const { username } = sanitizeParams(resolved);
  const targetPath =
    username && username !== "creator"
      ? `/${encodeURIComponent(username)}`
      : "/";

  return <MilestoneRedirect targetPath={targetPath} />;
}
