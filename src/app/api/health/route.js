import mongoose from "mongoose";
import { connection, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";

export async function GET() {
  await connection();
  try {
    await connectDB();
    const dbReady = mongoose.connection.readyState === 1;
    return NextResponse.json(
      {
        status: dbReady ? "ok" : "degraded",
        db: dbReady ? "connected" : "disconnected",
        timestamp: new Date().toISOString(),
      },
      { status: dbReady ? 200 : 503 }
    );
  } catch {
    return NextResponse.json(
      {
        status: "error",
        db: "unreachable",
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}
