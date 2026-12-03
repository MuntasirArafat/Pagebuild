"use client";

import { useState, useEffect } from "react";
import { formatCompactCount } from "@/lib/achievement-badge";
import {
  Plus,
  ThumbsUp,
  MoreHorizontal,
  Globe,
  TrendingDown,
  ArrowLeftRight,
  Trash2,
  ExternalLink,
  Pencil,
  Link2,
  ImagePlus,
  Check,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { ConfirmDeleteDialog } from "@/components/confirm-delete-dialog";

function mapDbProject(p) {
  const chart = p.chart || {};
  const clicks = p.clicks || 0;
  const fallbackMax = Math.max(clicks, 4);
  const fallbackStep = Math.ceil(fallbackMax / 2);

  return {
    id: p._id,
    title: p.title,
    fullTitle: p.title,
    description: p.description || p.url || "Project",
    url: p.url || "",
    kind: p.kind || "url",
    status: p.kind === "normal" ? "Project" : "Online",
    upvotes: p.upvotes || 0,
    upvoted: false,
    featured: Boolean(p.featured),
    totalClicks: clicks,
    trendValue: chart.trendValue || "0%",
    trendDirection: chart.trendDirection || "flat",
    trendNote: "",
    iconType: "custom",
    imageUrl: p.imageUrl || (p.url ? getFaviconUrl(p.url) : ""),
    coverImage: p.coverImageUrl || "",
    yTicks: Array.isArray(chart.yTicks)
      ? chart.yTicks
      : [0, fallbackStep, fallbackStep * 2],
    maxY: chart.maxY || fallbackStep * 2,
    dates: Array.isArray(chart.dates) && chart.dates.length > 0
      ? chart.dates
      : ["14d ago", "7d ago", "Today"],
    areaSeries:
      Array.isArray(chart.areaSeries) && chart.areaSeries.length > 1
        ? chart.areaSeries
        : [0, clicks],
  };
}

function getFaviconUrl(rawUrl) {
  if (!rawUrl || !rawUrl.trim()) return "";
  try {
    const normalized = rawUrl.trim().startsWith("http")
      ? rawUrl.trim()
      : `https://${rawUrl.trim()}`;
    const { hostname } = new URL(normalized);
    if (!hostname || !hostname.includes(".")) return "";
    return `https://www.google.com/s2/favicons?domain=${hostname}&sz=128`;
  } catch {
    return "";
  }
}

function ProjectIcon({ type, imageUrl, title }) {
  if (imageUrl) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={imageUrl}
        alt={title || "Project icon"}
        className="h-9 w-9 shrink-0 rounded-md border border-zinc-200 bg-white object-cover shadow-2xs"
      />
    );
  }
  if (type === "snapshot") {
    return (
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-zinc-900 text-white shadow-2xs">
        <div className="flex h-5 w-5 flex-col justify-between rounded-[3px] border border-zinc-400/50 bg-zinc-800 p-0.5">
          <div className="h-1 w-full rounded-[1px] bg-white" />
          <div className="h-1 w-3/4 rounded-[1px] bg-zinc-400" />
        </div>
      </div>
    );
  }
  if (type === "json") {
    return (
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-zinc-950 font-mono text-xs font-bold text-white shadow-2xs">
        {"{ }"}
      </div>
    );
  }
  if (type === "dp") {
    return (
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-zinc-200 bg-zinc-100 text-xs font-bold tracking-tight text-zinc-800">
        DP
      </div>
    );
  }
  return (
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#8CFF2F] text-xs font-bold text-zinc-950">
      PR
    </div>
  );
}

function ProjectComboChart({ project }) {
  const width = 320;
  const height = 104;
  const padLeft = 6;
  const padRight = 6;
  const padTop = 8;
  const padBottom = 6;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const pointsCount = project.areaSeries.length;
  const xStep = plotW / (pointsCount - 1);

  const validPoints = project.areaSeries
    .map((val, idx) =>
      val === null
        ? null
        : {
            x: padLeft + idx * xStep,
            y: padTop + plotH - (val / project.maxY) * plotH,
          }
    )
    .filter(Boolean);

  let linePath = "";
  let areaPath = "";
  if (validPoints.length > 0) {
    linePath = `M ${validPoints[0].x} ${validPoints[0].y}`;
    for (let i = 1; i < validPoints.length; i++) {
      const prev = validPoints[i - 1];
      const curr = validPoints[i];
      const cx = (prev.x + curr.x) / 2;
      linePath += ` C ${cx} ${prev.y}, ${cx} ${curr.y}, ${curr.x} ${curr.y}`;
    }
    const last = validPoints[validPoints.length - 1];
    const first = validPoints[0];
    areaPath = `${linePath} L ${last.x} ${padTop + plotH} L ${first.x} ${
      padTop + plotH
    } Z`;
  }

  const gradientId = `area-grad-${project.id}`;

  return (
    <div className="flex flex-col gap-2 pt-2">
      <div className="flex items-stretch gap-2">
        <div className="flex flex-col-reverse justify-between py-1 text-[10px] text-zinc-400 tabular-nums">
          {project.yTicks.map((t) => (
            <span key={t} className="leading-none">
              {t}
            </span>
          ))}
        </div>

        <div className="relative flex-1">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="h-[104px] w-full overflow-visible"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8CFF2F" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#8CFF2F" stopOpacity="0.02" />
              </linearGradient>
            </defs>

            {[0, 0.5, 1].map((ratio) => {
              const y = padTop + plotH * ratio;
              return (
                <line
                  key={ratio}
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="#27272A"
                  strokeDasharray="3 3"
                  strokeWidth="1"
                />
              );
            })}

            {areaPath && <path d={areaPath} fill={`url(#${gradientId})`} />}
            {linePath && (
              <path
                d={linePath}
                fill="none"
                stroke="#8CFF2F"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            )}
          </svg>
        </div>
      </div>

      <div className="flex justify-center">
        <span className="rounded bg-zinc-800 px-2 py-0.5 text-[10px] font-medium text-zinc-400">
          3-day averages
        </span>
      </div>

      <div className="flex items-center justify-between px-4 text-[10px] text-zinc-400 tabular-nums">
        {project.dates.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
    </div>
  );
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [projectKind, setProjectKind] = useState("url"); // "url" | "normal"
  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [customImage, setCustomImage] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const loadProjects = () => {
      fetch("/api/projects", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!cancelled && Array.isArray(data?.projects)) {
            setProjects(data.projects.map(mapDbProject));
          }
        })
        .catch(() => {})
        .finally(() => {
          if (!cancelled) setLoadingProjects(false);
        });
    };
    loadProjects();
    const onFocus = () => loadProjects();
    window.addEventListener("focus", onFocus);
    return () => {
      cancelled = true;
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || dialogOpen) return;
      if (e.key === "n" || e.key === "N") {
        e.preventDefault();
        setDialogOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dialogOpen]);

  const toggleUpvote = (id) => {
    const target = projects.find((p) => p.id === id);
    if (!target) return;
    const delta = target.upvoted ? -1 : 1;
    setProjects((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              upvoted: !p.upvoted,
              upvotes: Math.max(0, p.upvotes + delta),
            }
          : p
      )
    );
    fetch(`/api/projects/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ upvoteDelta: delta }),
    }).catch(() => {});
  };

  const toggleFeatured = async (project) => {
    const nextFeatured = !project.featured;
    setProjects((prev) =>
      prev.map((p) =>
        p.id === project.id ? { ...p, featured: nextFeatured } : p
      )
    );
    try {
      const res = await fetch(`/api/projects/${encodeURIComponent(project.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ featured: nextFeatured }),
      });
      if (!res.ok) {
        throw new Error("Failed");
      }
      toast.success(
        nextFeatured
          ? `"${project.title}" marked as Featured.`
          : `"${project.title}" removed from Featured.`
      );
    } catch {
      setProjects((prev) =>
        prev.map((p) =>
          p.id === project.id ? { ...p, featured: !nextFeatured } : p
        )
      );
      toast.error("Failed to update Featured status.");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      const res = await fetch(
        `/api/projects/${encodeURIComponent(deleteTarget.id)}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        toast.error("Failed to delete project.");
        return;
      }
      setProjects((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      toast.success("Project deleted.");
      setDeleteTarget(null);
    } catch {
      toast.error("Network error while deleting project.");
    } finally {
      setDeleting(false);
    }
  };

  const openCreateDialog = () => {
    setEditingProject(null);
    setProjectKind("url");
    setNewTitle("");
    setNewUrl("");
    setNewDesc("");
    setCustomImage("");
    setCoverImage("");
    setIsFeatured(false);
    setDialogOpen(true);
  };

  const openEditDialog = (project) => {
    setEditingProject(project);
    setProjectKind(project.kind === "normal" ? "normal" : "url");
    setNewTitle(project.title || "");
    setNewUrl(project.url || "");
    setNewDesc(project.description || "");
    setCustomImage(project.imageUrl || "");
    setCoverImage(project.coverImage || "");
    setIsFeatured(Boolean(project.featured));
    setDialogOpen(true);
  };

  const handleTrackProjectClick = (id) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, totalClicks: (p.totalClicks || 0) + 1 } : p
      )
    );
    fetch(`/api/projects/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ incrementClicks: true }),
      keepalive: true,
    }).catch(() => {});
  };

  const autoFavicon = projectKind === "url" ? getFaviconUrl(newUrl) : "";
  const effectivePreviewImage = customImage || autoFavicon;

  const handleImageUpload = async (e, setter) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", "projects");
    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.url) {
        setter(data.url);
        toast.success("Image uploaded.");
        return;
      }
      toast.error(data?.error || "Failed to upload project image.");
    } catch {
      toast.error("Network error while uploading image.");
    }
  };

  const handleSaveProject = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    if (projectKind === "url" && !newUrl.trim()) return;

    const formattedUrl =
      projectKind === "url"
        ? newUrl.trim().startsWith("http")
          ? newUrl.trim()
          : `https://${newUrl.trim()}`
        : "";

    const payload = {
      title: newTitle.trim(),
      description:
        newDesc.trim() ||
        (projectKind === "url" ? formattedUrl : "New project"),
      url: formattedUrl,
      kind: projectKind,
      imageUrl: effectivePreviewImage,
      coverImageUrl: coverImage,
      featured: isFeatured,
    };

    if (editingProject) {
      const res = await fetch(
        `/api/projects/${encodeURIComponent(editingProject.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (res.ok && data?.project) {
        setProjects((prev) =>
          prev.map((p) =>
            p.id === editingProject.id ? mapDbProject(data.project) : p
          )
        );
        toast.success("Project updated.");
      } else {
        toast.error(data?.error || "Failed to update project.");
        return;
      }
    } else {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data?.project) {
        setProjects((prev) => [mapDbProject(data.project), ...prev]);
        toast.success("Project created.");
      } else {
        toast.error(data?.error || "Failed to create project.");
        return;
      }
    }

    setEditingProject(null);
    setNewTitle("");
    setNewUrl("");
    setNewDesc("");
    setCustomImage("");
    setCoverImage("");
    setIsFeatured(false);
    setDialogOpen(false);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-[22px] font-semibold tracking-tight text-zinc-100">
          Projects
        </h1>

        <Button
          onClick={openCreateDialog}
          className="h-9 gap-2 rounded-md bg-[#8CFF2F] px-3.5 text-xs font-semibold text-zinc-950 shadow-xs hover:bg-[#7CE822]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Project</span>
          <kbd className="ml-0.5 rounded bg-white/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
            N
          </kbd>
        </Button>
      </div>

      {loadingProjects ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Card
              key={idx}
              className="flex flex-col gap-4 rounded-xl border-zinc-800 bg-zinc-900/70 p-4"
            >
              <div className="flex items-center gap-3">
                <Skeleton className="h-9 w-9 rounded-md" />
                <div className="flex flex-1 flex-col gap-1.5">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-44" />
                </div>
              </div>
              <Skeleton className="h-24 w-full rounded-md" />
            </Card>
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-900/40 p-10 text-center">
          <p className="text-sm font-medium text-zinc-200">No projects yet</p>
          <p className="mt-1 text-xs text-zinc-500">
            Click &ldquo;Add Project&rdquo; to publish your first project.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
          <Card
            key={project.id}
            className="flex cursor-pointer flex-col justify-between gap-3 rounded-xl border-zinc-800 bg-zinc-900/70 p-4 shadow-2xs transition-shadow hover:shadow-sm"
          >
            {project.coverImage && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={project.coverImage}
                alt={`${project.title} cover`}
                className="h-28 w-full rounded-md border border-zinc-800 object-cover"
              />
            )}
            <div className="flex items-start justify-between gap-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <ProjectIcon
                  type={project.iconType}
                  imageUrl={project.imageUrl}
                  title={project.title}
                />
                <div className="min-w-0">
                  <h3
                    title={project.fullTitle}
                    className="truncate text-[13.5px] font-semibold text-zinc-100"
                  >
                    {project.title}
                  </h3>
                  <p className="truncate text-xs text-zinc-400">
                    {project.description}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => toggleUpvote(project.id)}
                  className={cn(
                    "inline-flex h-7 items-center gap-1.5 rounded-md border px-2 text-xs font-semibold transition-colors",
                    project.upvoted
                      ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-400"
                      : "border-zinc-800 bg-zinc-950 text-zinc-400 hover:bg-zinc-800"
                  )}
                >
                  <ThumbsUp
                    className={cn(
                      "h-3 w-3",
                      project.upvoted
                        ? "fill-emerald-400 text-emerald-400"
                        : "text-zinc-400"
                    )}
                  />
                  <span className="tabular-nums">{formatCompactCount(project.upvotes)}</span>
                </button>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      aria-label="Project options"
                      className="flex h-7 w-7 items-center justify-center rounded-md border border-zinc-800 bg-zinc-950 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-100"
                    >
                      <MoreHorizontal className="h-3.5 w-3.5" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="w-40 border border-zinc-800 bg-zinc-900 text-zinc-200 shadow-xl ring-0"
                  >
                    <DropdownMenuItem
                      onClick={() => openEditDialog(project)}
                      className="cursor-pointer text-zinc-200 focus:bg-zinc-800 focus:text-white"
                    >
                      <Pencil className="mr-2 h-3.5 w-3.5 text-zinc-400" />
                      Edit Project
                    </DropdownMenuItem>
                    {project.url && (
                      <DropdownMenuItem
                        onClick={() => {
                          handleTrackProjectClick(project.id);
                          window.open(
                            project.url,
                            "_blank",
                            "noopener,noreferrer"
                          );
                        }}
                        className="cursor-pointer text-zinc-200 focus:bg-zinc-800 focus:text-white"
                      >
                        <ExternalLink className="mr-2 h-3.5 w-3.5 text-zinc-400" />
                        Open Project
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem
                      onClick={() => setDeleteTarget(project)}
                      className="cursor-pointer text-red-400 focus:bg-red-500/15 focus:text-red-300"
                    >
                      <Trash2 className="mr-2 h-3.5 w-3.5" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => toggleFeatured(project)}
                className={cn(
                  "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors",
                  project.featured
                    ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-400"
                    : "border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                )}
              >
                {project.featured && <Check className="h-3 w-3" />}
                <span>Featured</span>
              </button>
              <span className="inline-flex items-center gap-1 rounded-md border border-blue-500/30 bg-blue-500/15 px-2 py-0.5 text-[11px] font-medium text-blue-400">
                <Globe className="h-3 w-3" />
                {project.status}
              </span>
              {project.url && (
                <a
                  href={project.url}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => handleTrackProjectClick(project.id)}
                  className="inline-flex max-w-[180px] items-center gap-1 truncate rounded-md border border-zinc-800 bg-zinc-950 px-2 py-0.5 text-[11px] text-zinc-400 hover:text-zinc-100"
                >
                  <Link2 className="h-3 w-3 shrink-0" />
                  <span className="truncate">
                    {project.url.replace(/^https?:\/\//, "")}
                  </span>
                </a>
              )}
            </div>

            <div className="flex items-start justify-between">
              <div className="flex flex-col">
                <span className="text-[11px] text-zinc-400">Total clicks:</span>
                <span className="text-xl font-bold tracking-tight text-zinc-100 tabular-nums">
                  {formatCompactCount(project.totalClicks)}
                </span>
              </div>

              <div className="flex flex-col items-end gap-0.5">
                {project.trendDirection === "down" ? (
                  <span className="inline-flex items-center gap-1 rounded-md border border-red-500/30 bg-red-500/15 px-2 py-0.5 text-[11px] font-semibold text-red-400 tabular-nums">
                    <TrendingDown className="h-3 w-3" />
                    {project.trendValue}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-800/80 px-2 py-0.5 text-[11px] font-semibold text-zinc-300 tabular-nums">
                    <ArrowLeftRight className="h-3 w-3" />
                    {project.trendValue}
                  </span>
                )}
                {project.trendNote && (
                  <span className="text-[10px] text-zinc-400">
                    {project.trendNote}
                  </span>
                )}
              </div>
            </div>

            <ProjectComboChart project={project} />
          </Card>
        ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="dark border-zinc-800 bg-[#0D0D10] text-zinc-100 sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle className="text-zinc-100">
              {editingProject ? "Edit Project" : "Add Project"}
            </DialogTitle>
            <DialogDescription className="text-zinc-400">
              {editingProject
                ? "Update your project details, icon, or URL."
                : "Add a new project to track clicks, upvotes, and daily analytics."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveProject} className="flex flex-col gap-4 pt-2">
            <div className="flex flex-col gap-1.5">
              <Label>Project Type</Label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: "url", label: "URL Project" },
                  { id: "normal", label: "Normal Project" },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setProjectKind(t.id)}
                    className={cn(
                      "rounded-md border py-1.5 text-xs font-medium transition-colors",
                      projectKind === t.id
                        ? "border-[#8CFF2F] bg-[#8CFF2F]/15 text-[#8CFF2F]"
                        : "border-zinc-800 bg-zinc-950 text-zinc-400 hover:bg-zinc-900"
                    )}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {projectKind === "url" && (
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="project-url">Project URL</Label>
                <Input
                  id="project-url"
                  placeholder="https://pagebuild.me"
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <Label>
                  {projectKind === "url"
                    ? "Project Favicon / Custom Image"
                    : "Project Image (512×512)"}
                </Label>
                {customImage && (
                  <button
                    type="button"
                    onClick={() => setCustomImage("")}
                    className="text-[11px] text-red-500 hover:text-red-600"
                  >
                    Remove
                  </button>
                )}
              </div>

              <div className="flex items-center gap-3 rounded-md border border-zinc-800 bg-zinc-950/80 p-2.5">
                {effectivePreviewImage ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={effectivePreviewImage}
                    alt="Preview"
                    className="h-11 w-11 shrink-0 rounded-md border border-zinc-800 bg-zinc-900 object-cover"
                  />
                ) : (
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-dashed border-zinc-700 bg-zinc-900 text-zinc-500">
                    <ImagePlus className="h-4 w-4" />
                  </div>
                )}

                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="truncate text-xs font-medium text-zinc-300">
                    {customImage
                      ? "Custom image selected"
                      : autoFavicon
                      ? "Auto-fetched from URL favicon"
                      : projectKind === "url"
                      ? "Enter URL for auto-favicon or upload image"
                      : "Upload square image (512×512 px)"}
                  </span>
                  <label className="w-fit cursor-pointer rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-zinc-200 hover:bg-zinc-800">
                    {customImage ? "Change Image" : "Upload Custom Image"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleImageUpload(e, setCustomImage)}
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <Label>Cover Image (Optional)</Label>
                {coverImage && (
                  <button
                    type="button"
                    onClick={() => setCoverImage("")}
                    className="text-[11px] text-red-500 hover:text-red-600"
                  >
                    Remove
                  </button>
                )}
              </div>
              {coverImage ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={coverImage}
                  alt="Cover preview"
                  className="h-24 w-full rounded-md border border-zinc-800 object-cover"
                />
              ) : (
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-zinc-700 bg-zinc-950/70 py-3 text-xs font-medium text-zinc-400 hover:border-[#8CFF2F] hover:bg-[#8CFF2F]/10">
                  <ImagePlus className="h-4 w-4 text-zinc-400" />
                  <span>Upload Cover Image</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImageUpload(e, setCoverImage)}
                  />
                </label>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="project-title">Project Title</Label>
              <Input
                id="project-title"
                placeholder="e.g. Pagebuild Analytics"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="project-desc">Short Description</Label>
              <Input
                id="project-desc"
                placeholder="e.g. Track portfolio views and project clicks"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
              />
            </div>

            <button
              type="button"
              onClick={() => setIsFeatured((v) => !v)}
              className="flex items-center justify-between rounded-md border border-zinc-800 bg-zinc-950/70 px-3 py-2 text-left text-xs transition-colors hover:border-zinc-700"
            >
              <div>
                <div className="font-medium text-zinc-200">
                  Featured Project
                </div>
                <div className="text-[11px] text-zinc-400">
                  Highlight this project in the Featured tab on your portfolio
                </div>
              </div>
              <span
                className={cn(
                  "flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors",
                  isFeatured
                    ? "border-[#8CFF2F] bg-[#8CFF2F] text-zinc-950"
                    : "border-zinc-700 bg-zinc-900"
                )}
              >
                {isFeatured && <Check className="h-3.5 w-3.5" />}
              </span>
            </button>
            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-[#8CFF2F] font-semibold text-zinc-950 hover:bg-[#7CE822]"
              >
                {editingProject ? "Save Changes" : "Create Project"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete Project"
        description={`Are you sure you want to delete "${deleteTarget?.title || "this project"}"? This action cannot be undone.`}
        confirmLabel="Delete Project"
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
