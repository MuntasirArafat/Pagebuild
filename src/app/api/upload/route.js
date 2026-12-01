import { NextResponse } from "next/server";
import { requireSubscribedUser } from "@/lib/api-auth";
import { deleteR2ObjectByUrl, isR2Configured, uploadToR2 } from "@/lib/r2";
import { Profile } from "@/models/Profile";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_MEDIA_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB

// Strictly raster images only (no image/svg+xml to prevent stored XSS on asset origin)
const IMAGE_MIME_TO_EXT = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

const BUILDER_MEDIA_MIME_TO_EXT = {
  "audio/mpeg": "mp3",
  "audio/mp3": "mp3",
  "audio/wav": "wav",
  "audio/x-wav": "wav",
  "audio/ogg": "ogg",
  "audio/mp4": "m4a",
  "audio/x-m4a": "m4a",
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
};

const ALLOWED_FOLDERS = new Set(["avatars", "projects", "cv", "builder", "og"]);

function hasValidMagicBytes(buffer, mime) {
  if (!buffer || buffer.length < 12) return false;

  switch (mime) {
    case "image/jpeg":
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    case "image/png":
      return (
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47
      );
    case "image/gif":
      return (
        buffer[0] === 0x47 &&
        buffer[1] === 0x49 &&
        buffer[2] === 0x46 &&
        buffer[3] === 0x38
      );
    case "image/webp":
      return (
        buffer.toString("ascii", 0, 4) === "RIFF" &&
        buffer.toString("ascii", 8, 12) === "WEBP"
      );
    case "audio/mpeg":
    case "audio/mp3":
      return (
        buffer.toString("ascii", 0, 3) === "ID3" ||
        (buffer[0] === 0xff && (buffer[1] & 0xe0) === 0xe0)
      );
    case "audio/wav":
    case "audio/x-wav":
      return (
        buffer.toString("ascii", 0, 4) === "RIFF" &&
        buffer.toString("ascii", 8, 12) === "WAVE"
      );
    case "audio/ogg":
      return buffer.toString("ascii", 0, 4) === "OggS";
    case "audio/mp4":
    case "audio/x-m4a":
    case "video/mp4":
    case "video/quicktime":
      return buffer.toString("ascii", 4, 8) === "ftyp";
    case "video/webm":
      return (
        buffer[0] === 0x1a &&
        buffer[1] === 0x45 &&
        buffer[2] === 0xdf &&
        buffer[3] === 0xa3
      );
    default:
      return false;
  }
}

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rlIp = checkRateLimit(`upload:ip:${ip}`, {
      limit: 30,
      windowMs: 60_000,
    });
    if (!rlIp.allowed) {
      return NextResponse.json(
        { error: "Too many uploads. Please wait a moment." },
        { status: 429 }
      );
    }

    const auth = await requireSubscribedUser();
    if (auth.error) return auth.error;
    const { user } = auth;

    const rlUser = checkRateLimit(`upload:user:${user._id.toString()}`, {
      limit: 25,
      windowMs: 60_000,
    });
    if (!rlUser.allowed) {
      return NextResponse.json(
        { error: "Upload rate limit reached. Please wait a moment." },
        { status: 429 }
      );
    }

    if (!isR2Configured()) {
      return NextResponse.json(
        {
          error:
            " R2 storage is not configured yet.",
        },
        { status: 503 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");
    const rawFolder = String(formData.get("folder") || "avatars");
    const folder = ALLOWED_FOLDERS.has(rawFolder) ? rawFolder : "avatars";

    if (!file || typeof file === "string") {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    const imageExt = IMAGE_MIME_TO_EXT[file.type];
    const mediaExt =
      folder === "builder" ? BUILDER_MEDIA_MIME_TO_EXT[file.type] : null;
    const ext = imageExt || mediaExt;

    if (!ext) {
      return NextResponse.json(
        {
          error:
            folder === "builder"
              ? "Unsupported file format. Use PNG, JPG, WEBP, GIF, MP4, WEBM, MP3, WAV, or M4A."
              : "Unsupported image format. Use PNG, JPG, WEBP, or GIF.",
        },
        { status: 400 }
      );
    }

    const maxBytes = mediaExt ? MAX_MEDIA_SIZE_BYTES : MAX_IMAGE_SIZE_BYTES;
    if (file.size > maxBytes) {
      return NextResponse.json(
        {
          error: mediaExt
            ? "Media file must be 20 MB or smaller."
            : "Image must be 5 MB or smaller.",
        },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    if (!hasValidMagicBytes(buffer, file.type)) {
      return NextResponse.json(
        { error: "File content does not match the declared file type." },
        { status: 400 }
      );
    }

    const key = `${folder}/${user._id.toString()}/${Date.now()}.${ext}`;
    const uploaded = await uploadToR2({
      buffer,
      key,
      contentType: file.type,
    });

    if (folder === "avatars") {
      const previousAvatar = user.image;
      user.image = uploaded.url;
      await user.save();
      await Profile.findOneAndUpdate(
        { userId: user._id },
        { $set: { avatarUrl: uploaded.url } }
      );
      if (previousAvatar && previousAvatar !== uploaded.url) {
        await deleteR2ObjectByUrl(previousAvatar);
      }
    }

    return NextResponse.json({ url: uploaded.url, key: uploaded.key });
  } catch (err) {
    console.error("R2 upload error:", err);
    return NextResponse.json(
      { error: "Failed to upload file." },
      { status: 500 }
    );
  }
}
