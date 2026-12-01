export const RESERVED_USERNAMES = new Set([
  "admin",
  "support",
  "pagebuild",
  "pagebuild",
  "api",
  "dashboard",
  "login",
  "signup",
  "forgot-password",
  "reset-password",
  "claim",
  "upgrade",
  "onboarding",
  "inactive",
  "milestone",
  "projects",
  "leads",
  "settings",
  "skills",
  "social-media",
  "theme",
  "domains",
  "cv",
  "whats-new",
  "page",
  "root",
  "demo",
  "robots.txt",
  "sitemap.xml",
  "favicon.ico",
]);

/**
 * Validates a username:
 * - No uppercase letters allowed
 * - Only lowercase a-z, digits 0-9, underscore (_), and dot (.) allowed
 * - 3 to 30 characters, no leading/trailing dot or consecutive dots (..)
 */
export function validateUsername(raw) {
  const value = String(raw || "").trim();

  if (!value) {
    return { valid: false, username: "", error: "Username is required." };
  }
  if (/[A-Z]/.test(value)) {
    return {
      valid: false,
      username: value,
      error: "Uppercase letters are not allowed.",
    };
  }
  if (!/^[a-z0-9_.]+$/.test(value)) {
    return {
      valid: false,
      username: value,
      error: "Only lowercase letters, numbers, _ and . are allowed.",
    };
  }
  if (value.length < 3 || value.length > 30) {
    return {
      valid: false,
      username: value,
      error: "Username must be between 3 and 30 characters.",
    };
  }
  if (value.startsWith(".") || value.endsWith(".") || value.includes("..")) {
    return {
      valid: false,
      username: value,
      error: "Username cannot start/end with '.' or contain '..'.",
    };
  }
  if (RESERVED_USERNAMES.has(value)) {
    return {
      valid: false,
      username: value,
      error: "This username is reserved.",
    };
  }

  return { valid: true, username: value };
}
