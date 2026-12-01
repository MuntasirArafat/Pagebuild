import { connection, NextResponse } from "next/server";

const LANG_COLORS = {
  JavaScript: "#F1E05A",
  TypeScript: "#3178C6",
  Python: "#3572A5",
  Go: "#00ADD8",
  Rust: "#DEA584",
  Swift: "#F05138",
  Java: "#B07219",
  C: "#555555",
  "C++": "#F34B7D",
  HTML: "#E34C26",
  CSS: "#563D7C",
  PHP: "#777BB4",
  Shell: "#89E051",
};

function buildHeatmapFromContributions(contributions) {
  const heatmap = Array.from({ length: 38 }, () => Array(7).fill(0));
  if (!Array.isArray(contributions) || contributions.length === 0) {
    return heatmap;
  }

  // Take the most recent 38*7 = 266 days
  const slice = contributions.slice(-(38 * 7));
  slice.forEach((entry, idx) => {
    const col = Math.floor(idx / 7);
    const row = idx % 7;
    if (col < 38 && row < 7) {
      const lvl = Number(entry.level) || 0;
      heatmap[col][row] = Math.min(Math.max(lvl, 0), 3);
    }
  });
  return heatmap;
}

function parseGithubProfileHtml(html, username) {
  let publicRepos = 0;
  const counterMatch = html.match(
    /Repositories[\s\S]{0,400}?class="Counter"[^>]*>(\d+)</i
  );
  if (counterMatch?.[1]) {
    publicRepos = parseInt(counterMatch[1], 10) || 0;
  }

  const repos = [];
  const escapedUser = username.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const itemRegex = new RegExp(
    `href="/(${escapedUser}/([^/"?#]+))"[^>]*class="[^"]*text-bold[^"]*"[\\s\\S]{0,1200}?(?:itemprop="programmingLanguage">([^<]+)<)?`,
    "gi"
  );
  const seen = new Set();
  let m;
  while ((m = itemRegex.exec(html)) !== null && repos.length < 3) {
    const path = m[1];
    const name = m[2];
    const lang = (m[3] || "").trim() || "Code";
    if (!name || seen.has(name)) continue;
    seen.add(name);
    repos.push({
      name,
      lang,
      langColor: LANG_COLORS[lang] || "#818CF8",
      stars: 0,
      forks: 0,
      url: `https://github.com/${path}`,
    });
  }

  return { publicRepos, repos };
}

export async function GET(request) {
  await connection();
  try {
    const { searchParams } = new URL(request.url);
    const raw = (searchParams.get("username") || "").trim().replace(/^@/, "");
    if (!raw || !/^[a-zA-Z0-9-]+$/.test(raw)) {
      return NextResponse.json(
        { error: "Valid GitHub username is required." },
        { status: 400 }
      );
    }

    const apiHeaders = {
      Accept: "application/vnd.github+json",
      "User-Agent": "Pagebuild-App",
    };
    if (process.env.GITHUB_TOKEN) {
      apiHeaders.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }

    const [contribRes, userRes, reposRes] = await Promise.all([
      fetch(
        `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(raw)}?y=last`,
        { next: { revalidate: 300 } }
      ).catch(() => null),
      fetch(`https://api.github.com/users/${encodeURIComponent(raw)}`, {
        headers: apiHeaders,
        next: { revalidate: 300 },
      }).catch(() => null),
      fetch(
        `https://api.github.com/users/${encodeURIComponent(raw)}/repos?sort=updated&per_page=12`,
        { headers: apiHeaders, next: { revalidate: 300 } }
      ).catch(() => null),
    ]);

    const contribData =
      contribRes && contribRes.ok ? await contribRes.json() : null;
    const totalContributions = contribData?.total?.lastYear || 0;
    const heatmap = buildHeatmapFromContributions(contribData?.contributions);

    let username = raw;
    let publicRepos = 0;
    let repos = [];

    if (userRes && userRes.ok) {
      const userData = await userRes.json();
      username = userData.login || raw;
      publicRepos = userData.public_repos || 0;

      if (reposRes && reposRes.ok) {
        const reposData = await reposRes.json();
        repos = (Array.isArray(reposData) ? reposData : [])
          .filter((r) => !r.fork)
          .sort((a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0))
          .slice(0, 3)
          .map((r) => ({
            name: r.name,
            lang: r.language || "Code",
            langColor: LANG_COLORS[r.language] || "#818CF8",
            stars: r.stargazers_count || 0,
            forks: r.forks_count || 0,
            url: r.html_url,
          }));
      }
    } else {
      // Fallback to GitHub public profile HTML when REST API is rate-limited
      const htmlRes = await fetch(
        `https://github.com/${encodeURIComponent(raw)}`,
        {
          headers: { "User-Agent": "Mozilla/5.0" },
          next: { revalidate: 300 },
        }
      ).catch(() => null);
      if (htmlRes && htmlRes.ok) {
        const html = await htmlRes.text();
        const parsed = parseGithubProfileHtml(html, raw);
        publicRepos = parsed.publicRepos;
        repos = parsed.repos;
      }
    }

    return NextResponse.json({
      username,
      publicRepos,
      totalContributions,
      heatmap,
      repos,
    });
  } catch (err) {
    console.error("GET /api/github error:", err);
    return NextResponse.json(
      { error: "Failed to load GitHub activity." },
      { status: 500 }
    );
  }
}
