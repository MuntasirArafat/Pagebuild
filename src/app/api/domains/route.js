import dns from "dns/promises";
import { connection, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireSubscribedUser } from "@/lib/api-auth";
import { User } from "@/models/User";
import { Profile } from "@/models/Profile";

const CNAME_TARGET = (
  process.env.NEXT_PUBLIC_CNAME_TARGET || "cname.pagebuild.me"
)
  .trim()
  .toLowerCase()
  .replace(/\.$/, "");

function normalizeDomain(raw) {
  return String(raw || "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/\/.*$/, "")
    .replace(/:\d+$/, "")
    .replace(/\.$/, "");
}

async function verifyCnamePointing(domain) {
  // 1. Direct CNAME lookup (subdomains like www.example.com, portfolio.example.com)
  const cnameRecords = await dns.resolveCname(domain).catch(() => []);
  if (
    cnameRecords.some(
      (r) => r.toLowerCase().replace(/\.$/, "") === CNAME_TARGET
    )
  ) {
    return true;
  }

  // 2. Flattened CNAME / ALIAS lookup (root @ CNAME on Cloudflare, Porkbun, Namecheap ALIAS, etc.)
  const [domainIps4, targetIps4, domainIps6, targetIps6] = await Promise.all([
    dns.resolve4(domain).catch(() => []),
    dns.resolve4(CNAME_TARGET).catch(() => []),
    dns.resolve6(domain).catch(() => []),
    dns.resolve6(CNAME_TARGET).catch(() => []),
  ]);

  if (
    targetIps4.length > 0 &&
    domainIps4.some((ip) => targetIps4.includes(ip))
  ) {
    return true;
  }
  if (
    targetIps6.length > 0 &&
    domainIps6.some((ip) => targetIps6.includes(ip))
  ) {
    return true;
  }

  return false;
}

async function syncVercelDomain(domain, method = "POST") {
  const token = process.env.VERCEL_AUTH_TOKEN;
  const projectId = process.env.VERCEL_PROJECT_ID;
  if (!token || !projectId || !domain) return;

  const teamQuery = process.env.VERCEL_TEAM_ID
    ? `?teamId=${encodeURIComponent(process.env.VERCEL_TEAM_ID)}`
    : "";
  const endpoint =
    method === "DELETE"
      ? `https://api.vercel.com/v9/projects/${encodeURIComponent(projectId)}/domains/${encodeURIComponent(domain)}${teamQuery}`
      : `https://api.vercel.com/v10/projects/${encodeURIComponent(projectId)}/domains${teamQuery}`;

  await fetch(endpoint, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    ...(method === "POST" ? { body: JSON.stringify({ name: domain }) } : {}),
  }).catch((err) => console.error("Vercel Domains API sync error:", err));
}

export async function GET(request) {
  await connection();
  try {
    const { searchParams } = new URL(request.url);
    const hostParam = searchParams.get("host");
    const caddyDomainParam = searchParams.get("domain");

    // Caddy on_demand_tls verification hook (?domain=example.com -> 200 if verified, 404 otherwise)
    if (caddyDomainParam) {
      const cleanCaddyHost = normalizeDomain(caddyDomainParam);
      if (!cleanCaddyHost) {
        return NextResponse.json({ allowed: false }, { status: 404 });
      }
      await connectDB();
      const exists = await Profile.findOne({
        "customDomain.domain": cleanCaddyHost,
        "customDomain.verified": true,
      }).select("_id");
      return NextResponse.json(
        { allowed: Boolean(exists) },
        { status: exists ? 200 : 404 }
      );
    }

    // Public lookup for middleware host routing
    if (hostParam) {
      const cleanHost = normalizeDomain(hostParam);
      if (!cleanHost) {
        return NextResponse.json({ username: null });
      }
      await connectDB();
      const candidates = [cleanHost];
      if (cleanHost.startsWith("www.")) {
        candidates.push(cleanHost.slice(4));
      } else {
        candidates.push(`www.${cleanHost}`);
      }

      const profile = await Profile.findOne({
        "customDomain.domain": { $in: candidates },
        "customDomain.verified": true,
      }).select("userId username");

      if (!profile) {
        return NextResponse.json({ username: null });
      }

      const owner = await User.findById(profile.userId).select("username");
      const resolvedUsername = owner?.username || profile.username;
      if (!owner || !resolvedUsername) {
        return NextResponse.json({
          username: resolvedUsername || null,
          inactive: true,
        });
      }

      return NextResponse.json({
        username: resolvedUsername,
        verified: true,
        inactive: monthlyViews >= limit,
      });
    }

    const auth = await requireSubscribedUser();
    if (auth.error) return auth.error;

    const profile = await Profile.findOne({ userId: auth.user._id }).select(
      "customDomain"
    );
    return NextResponse.json({
      customDomain: profile?.customDomain || { domain: "", verified: false },
    });
  } catch (err) {
    console.error("GET /api/domains error:", err);
    return NextResponse.json(
      { error: "Failed to load domain settings." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const auth = await requireSubscribedUser();
    if (auth.error) return auth.error;
    const { user } = auth;

    if (!user.username) {
      return NextResponse.json(
        { error: "Claim a username before connecting a custom domain." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const domain = normalizeDomain(body.domain);
    if (
      !domain ||
      !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/.test(domain)
    ) {
      return NextResponse.json(
        { error: "Please enter a valid domain name (e.g. portfolio.com)." },
        { status: 400 }
      );
    }

    const conflict = await Profile.findOne({
      "customDomain.domain": domain,
      userId: { $ne: user._id },
    }).select("_id");
    if (conflict) {
      return NextResponse.json(
        { error: "This domain is already connected to another account." },
        { status: 409 }
      );
    }

    let verified = false;
    try {
      verified = await verifyCnamePointing(domain);
    } catch {
      verified = false;
    }

    const customDomain = { domain, verified };
    await Profile.findOneAndUpdate(
      { userId: user._id },
      {
        $set: { customDomain },
        $setOnInsert: { username: user.username },
      },
      { upsert: true, new: true, runValidators: true }
    );

    await syncVercelDomain(domain, "POST");

    return NextResponse.json({
      customDomain,
      message: verified
        ? "Domain verified and connected!"
        : `Domain saved. Point a CNAME record to ${CNAME_TARGET} and click Save & Verify again.`,
    });
  } catch (err) {
    if (err?.code === 11000) {
      return NextResponse.json(
        { error: "This domain is already connected to another account." },
        { status: 409 }
      );
    }
    console.error("POST /api/domains error:", err);
    return NextResponse.json(
      { error: "Failed to save domain." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    const auth = await requireSubscribedUser();
    if (auth.error) return auth.error;

    const existing = await Profile.findOne({ userId: auth.user._id }).select(
      "customDomain"
    );
    const prevDomain = existing?.customDomain?.domain;

    const customDomain = { domain: "", verified: false };
    await Profile.findOneAndUpdate(
      { userId: auth.user._id },
      { $set: { customDomain } },
      { runValidators: true }
    );

    if (prevDomain) {
      await syncVercelDomain(prevDomain, "DELETE");
    }

    return NextResponse.json({ customDomain });
  } catch (err) {
    console.error("DELETE /api/domains error:", err);
    return NextResponse.json(
      { error: "Failed to remove domain." },
      { status: 500 }
    );
  }
}
