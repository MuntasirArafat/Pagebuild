export default function robots() {
  const baseUrl = (
    process.env.NEXT_PUBLIC_APP_URL || "https://pagebuild.me"
  ).replace(/\/$/, "");

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/dashboard",
          "/projects",
          "/social-media",
          "/skills",
          "/cv",
          "/theme",
          "/domains",
          "/settings",
          "/onboarding",
          "/claim",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
