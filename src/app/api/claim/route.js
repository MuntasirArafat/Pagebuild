import { connection, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAuthUser } from "@/lib/api-auth";
import { User } from "@/models/User";
import { Profile } from "@/models/Profile";
import { RESERVED_USERNAMES, validateUsername } from "@/lib/username";

export { RESERVED_USERNAMES };

export async function GET(request) {
  await connection();
  try {
    const { searchParams } = new URL(request.url);
    const check = validateUsername(searchParams.get("username"));

    if (!check.valid) {
      return NextResponse.json({
        available: false,
        username: check.username,
        reason: check.error,
      });
    }

    const username = check.username;
    await connectDB();
    const existing = await User.findOne({ username }).select("_id");

    return NextResponse.json({
      available: !existing,
      username,
      reason: existing ? `pagebuild.me/${username} is already taken.` : null,
    });
  } catch (err) {
    console.error("Claim check error:", err);
    return NextResponse.json(
      { error: "Could not check username availability." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const auth = await requireAuthUser();
    if (auth.error) return auth.error;

    const { user } = auth;
    if (user.username) {
      return NextResponse.json(
        { error: "You have already claimed a username." },
        { status: 409 }
      );
    }

    const body = await request.json();
    const check = validateUsername(body.username);

    if (!check.valid) {
      return NextResponse.json(
        { error: check.error },
        { status: RESERVED_USERNAMES.has(check.username) ? 409 : 400 }
      );
    }

    const username = check.username;

    const claimedUser = await User.findOneAndUpdate(
      {
        _id: user._id,
        $or: [{ username: { $exists: false } }, { username: null }, { username: "" }],
      },
      { $set: { username } },
      { new: true }
    );

    if (!claimedUser) {
      return NextResponse.json(
        { error: "Username already set for this account." },
        { status: 409 }
      );
    }

    await Profile.findOneAndUpdate(
      { userId: user._id },
      {
        $setOnInsert: {
          userId: user._id,
          displayName: user.name,
          avatarUrl: user.image || "",
          theme: "indiedevs",
        },
        $set: { username },
      },
      { upsert: true, new: true }
    );

    return NextResponse.json({
      username: claimedUser.username,
      nextStep: "/onboarding",
    });
  } catch (err) {
    if (err?.code === 11000) {
      return NextResponse.json(
        { error: "That username was just claimed. Please choose another." },
        { status: 409 }
      );
    }
    console.error("Claim save error:", err);
    return NextResponse.json(
      { error: "Failed to claim username." },
      { status: 500 }
    );
  }
}
