import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { requireSubscribedUser } from "@/lib/api-auth";
import { Project } from "@/models/Project";
import { AnalyticsEvent } from "@/models/AnalyticsEvent";
import { deleteR2ObjectByUrl } from "@/lib/r2";
import { sanitizeHttpUrl } from "@/lib/security";

function resolveFaviconUrl(rawUrl) {
  if (!rawUrl) return "";
  try {
    const normalized = rawUrl.startsWith("http")
      ? rawUrl
      : `https://${rawUrl}`;
    const { hostname } = new URL(normalized);
    return hostname
      ? `https://www.google.com/s2/favicons?domain=${hostname}&sz=128`
      : "";
  } catch {
    return "";
  }
}

export async function PATCH(request, { params }) {
  try {
    const auth = await requireSubscribedUser();
    if (auth.error) return auth.error;
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid project ID." }, { status: 400 });
    }

    const body = await request.json();

    if (body.incrementClicks === true) {
      const project = await Project.findOneAndUpdate(
        { _id: id, userId: auth.user._id },
        { $inc: { clicks: 1 } },
        { new: true }
      );
      if (!project) {
        return NextResponse.json(
          { error: "Project not found." },
          { status: 404 }
        );
      }
      return NextResponse.json({ project });
    }

    if (body.upvoteDelta === 1 || body.upvoteDelta === -1) {
      const project = await Project.findOneAndUpdate(
        { _id: id, userId: auth.user._id },
        { $inc: { upvotes: body.upvoteDelta } },
        { new: true }
      );
      if (!project) {
        return NextResponse.json(
          { error: "Project not found." },
          { status: 404 }
        );
      }
      if (project.upvotes < 0) {
        project.upvotes = 0;
        await project.save();
      }
      return NextResponse.json({ project });
    }

    const existing = await Project.findOne({
      _id: id,
      userId: auth.user._id,
    });
    if (!existing) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }

    const update = {};
    if (body.title !== undefined) {
      update.title = String(body.title).trim().slice(0, 120);
    }
    if (body.description !== undefined) {
      update.description = String(body.description).trim().slice(0, 500);
    }
    if (body.kind !== undefined) {
      update.kind = body.kind === "normal" ? "normal" : "url";
    }
    if (body.url !== undefined) {
      const rawUrl = String(body.url).trim();
      update.url = rawUrl ? sanitizeHttpUrl(rawUrl) : "";
    }
    if (body.imageUrl !== undefined) {
      const rawImg = String(body.imageUrl).trim();
      update.imageUrl = rawImg
        ? sanitizeHttpUrl(rawImg, { allowRelative: true })
        : "";
    }
    if (body.coverImageUrl !== undefined) {
      const rawCover = String(body.coverImageUrl).trim();
      update.coverImageUrl = rawCover
        ? sanitizeHttpUrl(rawCover, { allowRelative: true })
        : "";
    }
    if (body.featured !== undefined) {
      update.featured = Boolean(body.featured);
    }

    const effectiveKind = update.kind ?? existing.kind;
    const effectiveUrl = update.url ?? existing.url;
    if (
      effectiveKind !== "normal" &&
      effectiveUrl &&
      update.imageUrl !== undefined &&
      !update.imageUrl
    ) {
      update.imageUrl = resolveFaviconUrl(effectiveUrl);
    }

    const project = await Project.findOneAndUpdate(
      { _id: id, userId: auth.user._id },
      { $set: update },
      { new: true }
    );

    if (
      update.imageUrl !== undefined &&
      existing.imageUrl &&
      existing.imageUrl !== project.imageUrl
    ) {
      await deleteR2ObjectByUrl(existing.imageUrl);
    }
    if (
      update.coverImageUrl !== undefined &&
      existing.coverImageUrl &&
      existing.coverImageUrl !== project.coverImageUrl
    ) {
      await deleteR2ObjectByUrl(existing.coverImageUrl);
    }

    return NextResponse.json({ project });
  } catch (err) {
    console.error("PATCH /api/projects/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to update project." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request, { params }) {
  try {
    const auth = await requireSubscribedUser();
    if (auth.error) return auth.error;
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid project ID." }, { status: 400 });
    }

    const deleted = await Project.findOneAndDelete({
      _id: id,
      userId: auth.user._id,
    });

    if (!deleted) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }

    await Promise.all([
      deleteR2ObjectByUrl(deleted.imageUrl),
      deleteR2ObjectByUrl(deleted.coverImageUrl),
      AnalyticsEvent.deleteMany({ userId: auth.user._id, projectId: deleted._id }),
    ]);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/projects/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to delete project." },
      { status: 500 }
    );
  }
}
