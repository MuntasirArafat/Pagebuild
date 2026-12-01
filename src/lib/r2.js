import {
  DeleteObjectCommand,
  DeleteObjectsCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";

let r2Client = null;

export function isR2Configured() {
  return Boolean(
    process.env.R2_ACCOUNT_ID &&
      process.env.R2_ACCESS_KEY_ID &&
      process.env.R2_SECRET_ACCESS_KEY &&
      process.env.R2_BUCKET_NAME &&
      process.env.R2_PUBLIC_URL
  );
}

function getR2Client() {
  if (r2Client) return r2Client;

  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;

  if (!accountId || !accessKeyId || !secretAccessKey) {
    throw new Error(" credentials are not configured.");
  }

  r2Client = new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
  });

  return r2Client;
}

export async function uploadToR2({ buffer, key, contentType }) {
  const bucket = process.env.R2_BUCKET_NAME;
  const publicUrl = (process.env.R2_PUBLIC_URL || "").replace(/\/$/, "");

  if (!bucket || !publicUrl) {
    throw new Error("R2_BUCKET_NAME and R2_PUBLIC_URL must be configured.");
  }

  const client = getR2Client();
  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: buffer,
      ContentType: contentType,
      CacheControl: "public, max-age=31536000, immutable",
    })
  );

  return {
    key,
    url: `${publicUrl}/${key}`,
  };
}

export function extractR2KeyFromUrl(url) {
  const publicUrl = (process.env.R2_PUBLIC_URL || "").replace(/\/$/, "");
  if (!publicUrl || typeof url !== "string") return null;
  if (!url.startsWith(`${publicUrl}/`)) return null;
  const key = url.slice(publicUrl.length + 1).split("?")[0].split("#")[0];
  return key || null;
}

export async function deleteR2ObjectByUrl(url) {
  if (!isR2Configured()) return;
  const key = extractR2KeyFromUrl(url);
  if (!key) return;
  try {
    const client = getR2Client();
    await client.send(
      new DeleteObjectCommand({
        Bucket: process.env.R2_BUCKET_NAME,
        Key: key,
      })
    );
  } catch (err) {
    console.error("Failed to delete R2 object:", err);
  }
}

export async function deleteAllUserR2Objects(userId) {
  if (!isR2Configured() || !userId) return;
  const bucket = process.env.R2_BUCKET_NAME;
  const prefixes = [
    `avatars/${userId}/`,
    `projects/${userId}/`,
    `cv/${userId}/`,
    `builder/${userId}/`,
    `og/${userId}/`,
  ];

  try {
    const client = getR2Client();
    for (const prefix of prefixes) {
      const listed = await client.send(
        new ListObjectsV2Command({
          Bucket: bucket,
          Prefix: prefix,
        })
      );
      const objects = (listed.Contents || [])
        .map((item) => item.Key)
        .filter(Boolean)
        .map((Key) => ({ Key }));
      if (objects.length > 0) {
        await client.send(
          new DeleteObjectsCommand({
            Bucket: bucket,
            Delete: { Objects: objects, Quiet: true },
          })
        );
      }
    }
  } catch (err) {
    console.error("Failed to clean up user R2 prefixes:", err);
  }
}
