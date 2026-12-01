const buckets = new Map();
const MAX_BUCKETS = 10_000;
let opsSincePrune = 0;

function pruneBuckets(now) {
  for (const [k, entry] of buckets.entries()) {
    if (entry.expiresAt <= now) {
      buckets.delete(k);
    }
  }
  while (buckets.size > MAX_BUCKETS) {
    const oldestKey = buckets.keys().next().value;
    if (oldestKey === undefined) break;
    buckets.delete(oldestKey);
  }
}

/**
 * Bounded sliding-window rate limiter per key.
 * Returns { allowed: boolean, remaining: number }.
 */
export function checkRateLimit(key, { limit = 20, windowMs = 60_000 } = {}) {
  const now = Date.now();
  opsSincePrune += 1;
  if (opsSincePrune >= 200 || buckets.size > MAX_BUCKETS) {
    opsSincePrune = 0;
    pruneBuckets(now);
  }

  const windowStart = now - windowMs;
  const existing = buckets.get(key);
  const timestamps = existing
    ? existing.timestamps.filter((t) => t > windowStart)
    : [];

  if (timestamps.length >= limit) {
    buckets.set(key, { timestamps, expiresAt: now + windowMs });
    return { allowed: false, remaining: 0 };
  }

  timestamps.push(now);
  buckets.delete(key);
  buckets.set(key, { timestamps, expiresAt: now + windowMs });
  return { allowed: true, remaining: limit - timestamps.length };
}

export function getClientIp(request) {
  const platformIp =
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-vercel-forwarded-for")?.split(",")[0] ||
    request.headers.get("x-real-ip");

  if (platformIp && platformIp.trim()) {
    const clean = platformIp.trim();
    if (clean.toLowerCase() !== "unknown") return clean.slice(0, 64);
  }

  const xff = request.headers.get("x-forwarded-for");
  if (xff) {
    const hops = xff
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s && s.toLowerCase() !== "unknown");
    if (hops.length > 0) {
      // Use rightmost hop added by reverse proxy rather than client-forged leftmost entry
      return hops[hops.length - 1].slice(0, 64);
    }
  }

  return "anon";
}
