import fs from "fs/promises";
import path from "path";
import sharp from "sharp";

/**
 * Resolves a local (`/public/...`), `https://`, or `data:image/...` image URL
 * into a resized `data:image/png;base64,...` URI safe for `next/og` (`satori`),
 * including `.webp` avatars which Satori otherwise drops silently.
 */
export async function resolveImageDataUri(rawUrl, sizePx = 256) {
  const cleanUrl = String(rawUrl || "").trim();
  if (!cleanUrl) return null;

  try {
    let inputBuffer = null;

    if (cleanUrl.startsWith("data:image/")) {
      const commaIdx = cleanUrl.indexOf(",");
      if (commaIdx === -1) return null;
      const meta = cleanUrl.slice(5, commaIdx).toLowerCase();
      if (meta.includes("svg")) return null;
      inputBuffer = Buffer.from(cleanUrl.slice(commaIdx + 1), "base64");
    } else if (cleanUrl.startsWith("/")) {
      const publicDir = path.resolve(process.cwd(), "public");
      const cleanRel = cleanUrl.split("?")[0].replace(/^\/+/, "");
      const targetPath = path.resolve(publicDir, cleanRel);
      if (!targetPath.startsWith(publicDir + path.sep)) return null;
      inputBuffer = await fs.readFile(targetPath);
    } else if (
      cleanUrl.startsWith("https://") ||
      (process.env.NODE_ENV !== "production" && cleanUrl.startsWith("http://"))
    ) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3500);
      const res = await fetch(cleanUrl, { signal: controller.signal });
      clearTimeout(timeout);
      if (!res.ok) return null;

      const contentType = (res.headers.get("content-type") || "")
        .split(";")[0]
        .trim()
        .toLowerCase();
      if (contentType === "image/svg+xml") return null;

      const arr = await res.arrayBuffer();
      if (!arr.byteLength || arr.byteLength > 6 * 1024 * 1024) return null;
      inputBuffer = Buffer.from(arr);
    }

    if (!inputBuffer || !inputBuffer.length) return null;

    const pngBuffer = await sharp(inputBuffer)
      .rotate()
      .resize(sizePx, sizePx, { fit: "cover", position: "centre" })
      .png()
      .toBuffer();

    return `data:image/png;base64,${pngBuffer.toString("base64")}`;
  } catch {
    return null;
  }
}
