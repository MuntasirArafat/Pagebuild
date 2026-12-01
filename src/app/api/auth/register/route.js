import crypto from "crypto";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { getCanonicalAppUrl } from "@/lib/security";
import { sendVerificationEmail } from "@/lib/mail";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rl = checkRateLimit(`register:${ip}`, {
      limit: 10,
      windowMs: 15 * 60_000,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many signup attempts. Please try again later." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const cleanName = String(body?.name || "").trim().slice(0, 80);
    const cleanEmail = String(body?.email || "").toLowerCase().trim();
    const password = String(body?.password || "");

    if (
      !cleanName ||
      !EMAIL_REGEX.test(cleanEmail) ||
      password.length < 6 ||
      password.length > 128
    ) {
      return NextResponse.json(
        {
          error:
            "Valid name, email address, and password (6–128 characters) are required.",
        },
        { status: 400 }
      );
    }

    await connectDB();

    const existing = await User.findOne({ email: cleanEmail }).select("_id");
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const rawVerifyToken = crypto.randomBytes(32).toString("hex");
    const hashedVerifyToken = crypto
      .createHash("sha256")
      .update(rawVerifyToken)
      .digest("hex");

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      name: cleanName,
      email: cleanEmail,
      passwordHash,
      emailVerifyToken: hashedVerifyToken,
      emailVerifyExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
      provider: "credentials",
    });

    const verifyUrl = `${getCanonicalAppUrl()}/api/auth/verify-email?token=${rawVerifyToken}`;
    sendVerificationEmail({
      to: user.email,
      name: user.name,
      verifyUrl,
    }).catch((err) => console.error("Mailflash verification email error:", err));

    return NextResponse.json(
      {
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: "Failed to create account." },
      { status: 500 }
    );
  }
}
