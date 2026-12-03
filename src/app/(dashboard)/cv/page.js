"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Building2, ExternalLink, ImagePlus, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDeleteDialog } from "@/components/confirm-delete-dialog";

function getFaviconUrl(rawUrl) {
  if (!rawUrl) return "";
  try {
    const normalized = rawUrl.startsWith("http") ? rawUrl : `https://${rawUrl}`;
    const { hostname } = new URL(normalized);
    return hostname
      ? `https://www.google.com/s2/favicons?domain=${hostname}&sz=128`
      : "";
  } catch {
    return "";
  }
}

export default function CvPage() {
  const [cvData, setCvData] = useState({
    summary: "",
    resumeUrl: "",
    experience: [],
    education: [],
  });
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editIndex, setEditIndex] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteIndex, setDeleteIndex] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [role, setRole] = useState("");
  const [company, setCompany] = useState("");
  const [companyUrl, setCompanyUrl] = useState("");
  const [customImage, setCustomImage] = useState("");
  const [period, setPeriod] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/profile")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.profile?.cvData) {
          setCvData({
            summary: data.profile.cvData.summary || "",
            resumeUrl: data.profile.cvData.resumeUrl || "",
            experience: Array.isArray(data.profile.cvData.experience)
              ? data.profile.cvData.experience
              : [],
            education: Array.isArray(data.profile.cvData.education)
              ? data.profile.cvData.education
              : [],
          });
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const autoFavicon = getFaviconUrl(companyUrl);
  const effectiveIconUrl = customImage || autoFavicon;

  const handleIconUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", "cv");
    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.url) {
        setCustomImage(data.url);
        toast.success("Company icon uploaded");
        return;
      }
      toast.error(data?.error || "Failed to upload company icon.");
    } catch {
      toast.error("Network error while uploading company icon.");
    }
  };

  const persistExperience = async (nextExperience) => {
    const nextCvData = { ...cvData, experience: nextExperience };
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cvData: nextCvData }),
    });
    if (!res.ok) {
      throw new Error("Failed to save experience.");
    }
    setCvData(nextCvData);
  };

  const resetForm = () => {
    setRole("");
    setCompany("");
    setCompanyUrl("");
    setCustomImage("");
    setPeriod("");
    setDescription("");
    setEditIndex(null);
  };

  const openAddDialog = () => {
    resetForm();
    setDialogOpen(true);
  };

  const openEditDialog = (idx) => {
    const entry = cvData.experience[idx];
    if (!entry) return;
    const autoIcon = getFaviconUrl(entry.companyUrl);
    setRole(entry.role || "");
    setCompany(entry.company || "");
    setCompanyUrl(entry.companyUrl || "");
    setCustomImage(
      entry.imageUrl && entry.imageUrl !== autoIcon ? entry.imageUrl : ""
    );
    setPeriod(entry.period || "");
    setDescription(entry.summary || "");
    setEditIndex(idx);
    setDialogOpen(true);
  };

  const handleSubmitEntry = async (e) => {
    e.preventDefault();
    if (!role.trim() || !company.trim() || saving) return;
    setSaving(true);
    const trimmedUrl = companyUrl.trim();
    const normalizedUrl = trimmedUrl
      ? trimmedUrl.startsWith("http")
        ? trimmedUrl
        : `https://${trimmedUrl}`
      : "";
    const isEditing = editIndex !== null;
    const existing = isEditing ? cvData.experience[editIndex] : null;
    const nextEntry = {
      id: existing?.id || `exp-${Date.now()}`,
      role: role.trim(),
      company: company.trim(),
      companyUrl: normalizedUrl,
      imageUrl: effectiveIconUrl,
      period: period.trim() || "Present",
      summary: description.trim(),
    };
    const nextExperience = isEditing
      ? cvData.experience.map((item, i) => (i === editIndex ? nextEntry : item))
      : [nextEntry, ...cvData.experience];
    try {
      await persistExperience(nextExperience);
      toast.success(isEditing ? "Experience updated." : "Experience added.");
      resetForm();
      setDialogOpen(false);
    } catch {
      toast.error("Failed to save experience.");
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (deleteIndex === null || deleting) return;
    setDeleting(true);
    try {
      const nextExperience = cvData.experience.filter(
        (_, i) => i !== deleteIndex
      );
      await persistExperience(nextExperience);
      toast.success("Experience deleted.");
      setDeleteIndex(null);
    } catch {
      toast.error("Failed to delete experience.");
    } finally {
      setDeleting(false);
    }
  };

  const entries = cvData.experience;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-zinc-100">
            CV &amp; Experience
          </h1>
          <p className="text-sm text-zinc-400">
            Career timeline shown on your public developer portfolio.
          </p>
        </div>

        <Button
          type="button"
          onClick={openAddDialog}
          className="h-9 gap-1.5 rounded-md bg-[#8CFF2F] px-3.5 text-xs font-semibold text-zinc-950 shadow-xs hover:bg-[#7CE822]"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Experience
        </Button>
      </div>

      {loading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 2 }).map((_, idx) => (
            <Card
              key={idx}
              className="flex items-center justify-between gap-4 rounded-xl border-zinc-800 bg-zinc-900/70 p-4"
            >
              <div className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-lg" />
                <div className="flex flex-col gap-2">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3 w-28" />
                </div>
              </div>
              <Skeleton className="h-5 w-20 rounded-md" />
            </Card>
          ))}
        </div>
      ) : entries.length === 0 ? (
        <Card className="rounded-xl border border-dashed border-zinc-800 bg-zinc-900/40 p-10 text-center">
          <p className="text-sm font-medium text-zinc-200">
            No experience entries yet
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Click &ldquo;Add Experience&rdquo; to add your roles and background.
          </p>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {entries.map((entry, idx) => {
            const iconSrc = entry.imageUrl || getFaviconUrl(entry.companyUrl);
            return (
              <Card
                key={entry.id || `${entry.company}-${idx}`}
                className="flex flex-col justify-between gap-2 rounded-xl border-zinc-800 bg-zinc-900/70 p-4 shadow-2xs sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-zinc-800 bg-zinc-950">
                    {iconSrc ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={iconSrc}
                        alt={entry.company}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Building2 className="h-4 w-4 text-zinc-500" />
                    )}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-zinc-100">
                      {entry.role}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-400">
                      <span>{entry.company}</span>
                      {entry.companyUrl && (
                        <a
                          href={entry.companyUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center text-zinc-500 hover:text-zinc-200"
                          aria-label={`Visit ${entry.company}`}
                        >
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                    {entry.summary && (
                      <p className="mt-1 text-xs text-zinc-400">
                        {entry.summary}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 self-start sm:self-center">
                  <Badge variant="secondary" className="text-xs font-medium">
                    {entry.period}
                  </Badge>
                  <button
                    type="button"
                    onClick={() => openEditDialog(idx)}
                    className="rounded-md p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
                    aria-label="Edit role"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteIndex(idx)}
                    className="rounded-md p-1.5 text-zinc-400 hover:bg-red-500/15 hover:text-red-400"
                    aria-label="Delete role"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) resetForm();
        }}
      >
        <DialogContent className="dark border-zinc-800 bg-[#0D0D10] text-zinc-100 sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle className="text-zinc-100">
              {editIndex !== null ? "Edit Experience" : "Add Experience"}
            </DialogTitle>
            <DialogDescription className="text-zinc-400">
              {editIndex !== null
                ? "Update this role or milestone on your public CV timeline."
                : "Add a role or milestone to display on your public CV timeline."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitEntry} className="flex flex-col gap-4 pt-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="cv-role">Role / Title</Label>
              <Input
                id="cv-role"
                placeholder="e.g. Product Engineer"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="cv-company">Company</Label>
              <Input
                id="cv-company"
                placeholder="e.g. Acme Inc."
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="cv-company-url">
                Company / Social URL (Optional)
              </Label>
              <Input
                id="cv-company-url"
                placeholder="https://acme.com or https://x.com/acme"
                value={companyUrl}
                onChange={(e) => setCompanyUrl(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <Label>Company Icon (Auto or Custom)</Label>
                {customImage && (
                  <button
                    type="button"
                    onClick={() => setCustomImage("")}
                    className="text-[11px] font-medium text-zinc-400 hover:text-zinc-200"
                  >
                    Reset
                  </button>
                )}
              </div>
              <div className="flex items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-950/70 p-2.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-md border border-zinc-800 bg-zinc-900">
                  {effectiveIconUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={effectiveIconUrl}
                      alt="Company icon preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ImagePlus className="h-4 w-4 text-zinc-500" />
                  )}
                </div>
                <div className="flex flex-1 flex-col gap-1">
                  <span className="text-[11px] text-zinc-400">
                    {companyUrl
                      ? "Auto-detected favicon from URL or upload custom"
                      : "Enter URL for auto-favicon or upload image"}
                  </span>
                  <label className="inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-zinc-200 hover:bg-zinc-800">
                    Upload Custom Icon
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleIconUpload}
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="cv-period">Period</Label>
              <Input
                id="cv-period"
                placeholder="e.g. 2022 – Present"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="cv-desc">Description</Label>
              <textarea
                id="cv-desc"
                rows={3}
                placeholder="Describe what you built or led in this role..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full resize-none rounded-md border border-zinc-800 bg-zinc-950/70 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-700 focus:outline-none focus:ring-1 focus:ring-zinc-700"
              />
            </div>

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
                disabled={saving}
                className="bg-[#8CFF2F] font-semibold text-zinc-950 hover:bg-[#7CE822]"
              >
                {saving
                  ? "Saving..."
                  : editIndex !== null
                    ? "Update Experience"
                    : "Save Experience"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDeleteDialog
        open={deleteIndex !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteIndex(null);
        }}
        title="Delete Experience"
        description="Are you sure you want to remove this experience entry from your CV?"
        confirmLabel="Delete Experience"
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
