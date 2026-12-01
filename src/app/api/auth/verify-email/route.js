import crypto from "crypto";
import { connection, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { getCanonicalAppUrl } from "@/lib/security";

export async function GET(request) {
  await connection();
  const baseUrl = getCanonicalAppUrl();
  try {
    const { searchParams } = new URL(request.url);
    const rawToken = String(searchParams.get("token") || "").trim();
    if (!rawToken) {
      return NextResponse.redirect(`${baseUrl}/login?verified=0`);
    }

    const hashedToken = crypto
      .createHash("sha256")
      .update(rawToken)
      .digest("hex");

    await connectDB();
    const updated = await User.findOneAndUpdate(
      {
        emailVerifyToken: hashedToken,
        emailVerifyExpires: { $gt: new Date() },
      },
      {
        $set: { emailVerified: new Date() },
        $unset: { emailVerifyToken: "", emailVerifyExpires: "" },
      }
    );

    if (!updated) {
      return NextResponse.redirect(`${baseUrl}/login?verified=0`);
    }

    return NextResponse.redirect(`${baseUrl}/login?verified=1`);
  } catch (err) {
    console.error("GET /api/auth/verify-email error:", err);
    return NextResponse.redirect(`${baseUrl}/login?verified=0`);
  }
}
