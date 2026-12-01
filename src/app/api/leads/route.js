import mongoose from "mongoose";
import { connection, NextResponse } from "next/server";
import { requireAuthUser, requireSubscribedUser } from "@/lib/api-auth";
import { Lead } from "@/models/Lead";

function escapeCsvCell(value) {
  const str = String(value ?? "");
  // Prevent CSV formula injection in spreadsheet apps
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

function escapeRegex(raw) {
  return String(raw || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request) {
  await connection();
  try {
    const auth = await requireAuthUser();
    if (auth.error) return auth.error;
    const { user } = auth;

    const { searchParams } = new URL(request.url);
    const format = searchParams.get("export");

    if (format === "csv") {
      const allLeads = await Lead.find({ userId: user._id })
        .sort({ createdAt: -1 })
        .select("email username createdAt")
        .lean();

      const header = ["Email", "Portfolio Handle", "Captured At (UTC)"];
      const rows = allLeads.map((lead) => [
        escapeCsvCell(lead.email),
        escapeCsvCell(lead.username ? `@${lead.username}` : ""),
        escapeCsvCell(
          lead.createdAt ? new Date(lead.createdAt).toISOString() : ""
        ),
      ]);

      const csv = [
        header.join(","),
        ...rows.map((r) => r.join(",")),
      ].join("\n");

      const dateSlug = new Date().toISOString().slice(0, 10);
      return new NextResponse(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="pagebuild-leads-${dateSlug}.csv"`,
          "Cache-Control": "no-store",
        },
      });
    }

    const rawPage = Number.parseInt(searchParams.get("page") || "1", 10);
    const rawLimit = Number.parseInt(searchParams.get("limit") || "10", 10);
    const page = Number.isFinite(rawPage) && rawPage >= 1 ? rawPage : 1;
    const limit =
      Number.isFinite(rawLimit) && rawLimit >= 5
        ? Math.min(rawLimit, 50)
        : 10;

    const search = String(searchParams.get("q") || "").trim().slice(0, 100);
    const filter = { userId: user._id };
    if (search) {
      filter.email = { $regex: escapeRegex(search), $options: "i" };
    }

    const [totalLeads, totalFiltered] = await Promise.all([
      Lead.countDocuments({ userId: user._id }),
      search ? Lead.countDocuments(filter) : Lead.countDocuments({ userId: user._id }),
    ]);

    const totalPages = Math.max(1, Math.ceil(totalFiltered / limit));
    const safePage = Math.min(page, totalPages);
    const skip = (safePage - 1) * limit;

    const leads = await Lead.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select("_id email username createdAt")
      .lean();

    return NextResponse.json({
      leads: leads.map((l) => ({
        id: String(l._id),
        email: l.email,
        username: l.username || user.username || "",
        createdAt: l.createdAt,
      })),
      pagination: {
        page: safePage,
        limit,
        totalFiltered,
        totalLeads,
        totalPages,
      },
    });
  } catch (err) {
    console.error("GET /api/leads error:", err);
    return NextResponse.json(
      { error: "Failed to load leads." },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    const auth = await requireSubscribedUser();
    if (auth.error) return auth.error;
    const { user } = auth;

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id") || "";
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid lead ID." }, { status: 400 });
    }

    await Lead.deleteOne({ _id: id, userId: user._id });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/leads error:", err);
    return NextResponse.json(
      { error: "Failed to delete lead." },
      { status: 500 }
    );
  }
}
