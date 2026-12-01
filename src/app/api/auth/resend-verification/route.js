import crypto from "crypto";
import { NextResponse } from "next/server";
import { requireAuthUser } from "@/lib/api-auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { getCanonicalAppUrl } from "@/lib/security";
import { sendVerificationEmail } from "@/lib/mail";
import { User } from "@/models/User";

export async function POST() {
  try {
    const auth = await requireAuthUser();
    if (auth.error) return auth.error;
    const { user } = auth;

    if (user.emailVerified) {
      return NextResponse.json({ alreadyVerified: true });
    }

    const rl = checkRateLimit(`resend-verify:${user._id.toString()}`, {
      limit: 3,
      windowMs: 15 * 60_000,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Please wait a few minutes before requesting another email." },
        { status: 429 }
      );
    }

    const rawVerifyToken = crypto.randomBytes(32).toString("hex");
    const hashedVerifyToken = crypto
      .createHash("sha256")
      .update(rawVerifyToken)
      .digest("hex");

    await User.collection.updateOne(
      { _id: user._id },
      {
        $set: {
          emailVerifyToken: hashedVerifyToken,
          emailVerifyExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
        },
      }
    );

    const verifyUrl = `${getCanonicalAppUrl()}/api/auth/verify-email?token=${rawVerifyToken}`;
    await sendVerificationEmail({
      to: user.email,
      name: user.name,
      verifyUrl,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("POST /api/auth/resend-verification error:", err);
    return NextResponse.json(
      { error: "Failed to send verification email." },
      { status: 500 }
    );
  }
}
