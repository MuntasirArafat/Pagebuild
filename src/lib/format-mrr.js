export function formatMrrDisplay(raw) {
  const str = String(raw || "").trim();
  if (!str) return "";

  // Check if the input is a plain number (optionally with $, commas, spaces, or trailing MRR / /mo)
  const cleanedNumeric = str
    .replace(/\s*(?:mrr|\/mo(?:nth)?|\/m)\s*$/i, "")
    .replace(/[$,\s]/g, "");
  if (/^\d+(\.\d+)?$/.test(cleanedNumeric)) {
    const num = parseFloat(cleanedNumeric);
    if (!Number.isFinite(num)) return str;
    if (num >= 1_000_000_000) {
      return `$${(num / 1_000_000_000).toFixed(1).replace(/\.0$/, "")}B`;
    }
    if (num >= 1_000_000) {
      return `$${(num / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
    }
    if (num >= 1_000) {
      return `$${(num / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
    }
    return `$${Math.round(num)}/M`;
  }

  return str;
}
