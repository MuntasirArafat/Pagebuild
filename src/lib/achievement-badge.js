export function formatCompactCount(value) {
  const num = Number(value) || 0;
  if (num >= 1_000_000_000) {
    return `${(num / 1_000_000_000).toFixed(1).replace(/\.0$/, "")}B`;
  }
  if (num >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (num >= 1_000) {
    return `${(num / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  }
  return num.toLocaleString();
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawHexagon(ctx, cx, cy, radius, cornerRadius = 12) {
  const points = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 180) * (60 * i - 90);
    points.push({
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle),
    });
  }

  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const prev = points[(i + 5) % 6];
    const curr = points[i];
    const next = points[(i + 1) % 6];

    const v1x = prev.x - curr.x;
    const v1y = prev.y - curr.y;
    const v2x = next.x - curr.x;
    const v2y = next.y - curr.y;

    const len1 = Math.hypot(v1x, v1y);
    const len2 = Math.hypot(v2x, v2y);

    const p1x = curr.x + (v1x / len1) * cornerRadius;
    const p1y = curr.y + (v1y / len1) * cornerRadius;
    const p2x = curr.x + (v2x / len2) * cornerRadius;
    const p2y = curr.y + (v2y / len2) * cornerRadius;

    if (i === 0) {
      ctx.moveTo(p1x, p1y);
    } else {
      ctx.lineTo(p1x, p1y);
    }
    ctx.quadraticCurveTo(curr.x, curr.y, p2x, p2y);
  }
  ctx.closePath();
}

/**
 * Renders a 1200x675 dark milestone card matching the green-hexagon Milestone UI.
 */
export function renderTrafficAchievementCanvas({ todayViews = 0 }) {
  const width = 1200;
  const height = 675;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // 1. Deep obsidian outer backdrop
  ctx.fillStyle = "#060708";
  ctx.fillRect(0, 0, width, height);

  // Subtle ambient glow behind card
  const bgGlow = ctx.createRadialGradient(340, 338, 30, 340, 338, 420);
  bgGlow.addColorStop(0, "rgba(34, 197, 94, 0.06)");
  bgGlow.addColorStop(1, "rgba(34, 197, 94, 0)");
  ctx.fillStyle = bgGlow;
  ctx.fillRect(0, 0, width, height);

  // 2. Centered dark rounded card
  const cardX = 62;
  const cardY = 126;
  const cardW = width - 124;
  const cardH = height - 252;

  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 36);
  const cardGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
  cardGrad.addColorStop(0, "#121516");
  cardGrad.addColorStop(1, "#0C0E0F");
  ctx.fillStyle = cardGrad;
  ctx.fill();

  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
  ctx.stroke();

  // 3. Left centerpiece: Green outlined rounded hexagon + compact count
  const hexCx = 258;
  const hexCy = height / 2;

  drawHexagon(ctx, hexCx, hexCy, 118, 16);
  ctx.fillStyle = "rgba(34, 197, 94, 0.03)";
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = "#22C55E";
  ctx.stroke();

  const compactToday = formatCompactCount(todayViews);
  ctx.fillStyle = "#22C55E";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const hexFontSize =
    compactToday.length >= 5 ? 46 : compactToday.length >= 4 ? 54 : 72;
  ctx.font = `700 ${hexFontSize}px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif`;
  ctx.fillText(compactToday, hexCx, hexCy + 4);

  // 4. Vertical hairline divider
  const dividerX = 434;
  ctx.beginPath();
  ctx.moveTo(dividerX, cardY + 62);
  ctx.lineTo(dividerX, cardY + cardH - 62);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // 5. Right-side Milestone pill + view count + subtitle
  const textX = 492;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  // Milestone pill
  const pillX = textX;
  const pillY = cardY + 68;
  const pillW = 200;
  const pillH = 54;
  drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 27);
  ctx.fillStyle = "rgba(34, 197, 94, 0.08)";
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = "rgba(34, 197, 94, 0.18)";
  ctx.stroke();

  // Trend-up arrow icon inside pill
  const iconX = pillX + 24;
  const iconY = pillY + 34;
  ctx.beginPath();
  ctx.moveTo(iconX, iconY);
  ctx.lineTo(iconX + 10, iconY - 10);
  ctx.lineTo(iconX + 16, iconY - 4);
  ctx.lineTo(iconX + 28, iconY - 16);
  ctx.strokeStyle = "#22C55E";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(iconX + 20, iconY - 16);
  ctx.lineTo(iconX + 28, iconY - 16);
  ctx.lineTo(iconX + 28, iconY - 8);
  ctx.stroke();

  // "Milestone" label
  ctx.fillStyle = "#B4B8BC";
  ctx.font =
    "500 24px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif";
  ctx.fillText("Milestone", pillX + 68, pillY + 35);

  // Main headline: "{views} views" (supports K, M, B for large counts)
  const viewWord = Number(todayViews) === 1 ? "view" : "views";
  ctx.fillStyle = "#FFFFFF";
  ctx.font =
    "800 72px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif";
  ctx.fillText(
    `${compactToday} ${viewWord}`,
    textX,
    pillY + 146
  );

  // Subtitle: "on your portfolio"
  ctx.fillStyle = "#9CA3AF";
  ctx.font =
    "400 38px -apple-system, BlinkMacSystemFont, 'Inter', sans-serif";
  ctx.fillText("on your portfolio", textX, pillY + 210);

  return canvas;
}

export function dataUrlToFile(dataUrl, filename = "pagebuild-milestone.png") {
  const [header, base64] = dataUrl.split(",");
  const mimeMatch = header?.match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : "image/png";
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new File([bytes], filename, { type: mime });
}

export function buildMilestoneShareUrl({
  username = "",
  todayViews = 0,
  totalViews = "0",
  origin = "",
}) {
  const base = origin || "https://pagebuild.me";
  const cleanUser = (username || "creator").toLowerCase().trim();
  const views = Number(todayViews) || 0;
  const total =
    Number.parseInt(String(totalViews || views).replace(/,/g, ""), 10) || views;
  return `${base}/milestone?u=${encodeURIComponent(cleanUser)}&v=${views}&t=${total}`;
}

export function buildXShareText({ username = "", todayViews = 0, origin = "" }) {
  const count = Number(todayViews) || 0;
  const viewWord = count === 1 ? "view" : "views";
  const base = origin || "https://pagebuild.me";
  const portfolioUrl = username ? `${base}/${username}` : base;

  return [
    `🏆 ${count.toLocaleString()} ${viewWord} on my portfolio today!`,
    "",
    `Check out my work & projects: ${portfolioUrl}`,
  ].join("\n");
}

export function buildXShareUrl({
  username = "",
  todayViews = 0,
  totalViews = "0",
  origin = "",
}) {
  const text = buildXShareText({ username, todayViews, origin });
  const milestoneUrl = buildMilestoneShareUrl({
    username,
    todayViews,
    totalViews,
    origin,
  });

  const params = new URLSearchParams({
    text,
    url: milestoneUrl,
  });

  return `https://x.com/intent/tweet?${params.toString()}`;
}
