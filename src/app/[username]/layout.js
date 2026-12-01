import { connection } from "next/server";
import { getCachedPublicPortfolio } from "@/lib/public-profile";
import { safeJsonLd } from "@/lib/security";

export async function generateMetadata({ params }) {
  await connection();
  const { username } = await params;
  const clean = decodeURIComponent(username || "").toLowerCase().trim();
  const fallbackName = clean
    ? clean.charAt(0).toUpperCase() + clean.slice(1)
    : "Creator";

  const data = await getCachedPublicPortfolio(clean);
  const profile = data?.profile;
  const displayName =
    profile?.displayName || data?.displayName || fallbackName;
  const isIndexable =
    data?.status === "ok" && profile?.preferences?.allowIndexing !== false;

  const title = `${displayName} (@${clean}) — Pagebuild`;
  const description =
    profile?.bio?.trim() ||
    `${displayName}'s developer portfolio, projects, and experience on Pagebuild.`;

  const hasCustomOg =
    (data?.plan === "pro" || data?.plan === "scale") &&
    profile?.customOgImageUrl;
  const ogImageUrl =
    hasCustomOg || `/${encodeURIComponent(clean)}/opengraph-image`;
  const faviconUrl = `/${encodeURIComponent(clean)}/avatar-icon`;

  return {
    title,
    description,
    icons: {
      icon: [{ url: faviconUrl }],
      shortcut: [faviconUrl],
      apple: [{ url: faviconUrl }],
    },
    alternates: {
      canonical: `/${clean}`,
    },
    robots: {
      index: Boolean(isIndexable),
      follow: Boolean(isIndexable),
    },
    openGraph: {
      title,
      description,
      type: "profile",
      url: `/${clean}`,
      siteName: "Pagebuild",
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `${displayName} portfolio preview`,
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

export default async function PublicProfileLayout({ children, params }) {
  await connection();
  const { username } = await params;
  const clean = decodeURIComponent(username || "").toLowerCase().trim();
  const data = await getCachedPublicPortfolio(clean);

  let jsonLd = null;
  if (
    data?.status === "ok" &&
    data.profile?.preferences?.allowIndexing !== false
  ) {
    const profile = data.profile;
    const sameAs = Array.isArray(profile.socialLinks)
      ? profile.socialLinks
          .map((l) => l.url)
          .filter((u) => typeof u === "string" && /^https?:\/\//i.test(u))
      : [];
    jsonLd = {
      "@context": "https://schema.org",
      "@type": "Person",
      name: profile.displayName || clean,
      alternateName: `@${clean}`,
      description: profile.bio || undefined,
      image: profile.avatarUrl || undefined,
      homeLocation: profile.location || undefined,
      sameAs: sameAs.length > 0 ? sameAs : undefined,
    };
  }

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
        />
      )}
      {children}
    </>
  );
}
