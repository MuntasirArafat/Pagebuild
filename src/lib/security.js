import crypto from "crypto";

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function safeJsonLd(data) {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}

export function getCanonicalAppUrl() {
  const raw =
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.NEXTAUTH_URL ||
    "http://localhost:3000";
  return raw.trim().replace(/\/$/, "");
}

export function sanitizeHttpUrl(
  raw,
  { allowMailto = false, allowRelative = false } = {}
) {
  const str = String(raw ?? "").trim();
  if (!str) return "";
  if (/[\u0000-\u001F\u007F]/.test(str)) return "";

  if (allowRelative && (str.startsWith("/") || str.startsWith("#"))) {
    if (str.startsWith("//")) return "";
    return str;
  }

  if (allowMailto && /^mailto:[^\s<>"]+$/i.test(str)) {
    return str;
  }

  const candidate =
    /^https?:\/\//i.test(str)
      ? str
      : /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(str)
        ? ""
        : `https://${str}`;

  if (!candidate) return "";

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return "";
    }
    return parsed.toString();
  } catch {
    return "";
  }
}

const BOT_UA_REGEX =
  /bot|crawler|spider|slurp|twitterbot|slackbot|discordbot|facebookexternalhit|whatsapp|linkedinbot|telegrambot|preview|headless|lighthouse|pingdom|uptimerobot|curl\/|python-requests|go-http-client|axios\//i;

export function isBotUserAgent(userAgent) {
  if (!userAgent) return false;
  return BOT_UA_REGEX.test(String(userAgent));
}

export function hashClientIp(ip) {
  const normalized = String(ip || "anon").trim();
  const salt = process.env.NEXTAUTH_SECRET || "pagebuild-ip-salt";
  return crypto
    .createHash("sha256")
    .update(`${salt}:${normalized}`)
    .digest("hex")
    .slice(0, 24);
}
