import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";

export async function requireAuthUser() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return {
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  await connectDB();
  const user = await User.findById(session.user.id);
  if (!user) {
    return {
      error: NextResponse.json({ error: "User not found" }, { status: 404 }),
    };
  }

  const tokenSessionVersion = Number(session.user.sessionVersion ?? 0);
  const dbSessionVersion = Number(user.sessionVersion ?? 0);
  if (tokenSessionVersion !== dbSessionVersion) {
    return {
      error: NextResponse.json(
        { error: "Session expired. Please sign in again." },
        { status: 401 }
      ),
    };
  }

  return { session, user };
}

export async function requireSubscribedUser() {
  return requireAuthUser();
}
