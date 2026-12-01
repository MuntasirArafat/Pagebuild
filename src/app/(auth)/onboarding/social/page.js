"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Globe, Mail, Plus, Trash2 } from "lucide-react";
import {
  FaXTwitter,
  FaGithub,
  FaInstagram,
  FaYoutube,
  FaLinkedinIn,
} from "react-icons/fa6";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const PLATFORMS = [
  { id: "X / Twitter", label: "X", Icon: FaXTwitter, prefix: "https://x.com/" },
  { id: "GitHub", label: "GitHub", Icon: FaGithub, prefix: "https://github.com/" },
  { id: "LinkedIn", label: "LinkedIn", Icon: FaLinkedinIn, prefix: "https://linkedin.com/in/" },
  { id: "Instagram", label: "Instagram", Icon: FaInstagram, prefix: "https://instagram.com/" },
  { id: "YouTube", label: "YouTube", Icon: FaYoutube, prefix: "https://youtube.com/@" },
  { id: "Email", label: "Email", Icon: Mail, prefix: "mailto:" },
  { id: "Website", label: "Website", Icon: Globe, prefix: "https://" },
];

function buildSocialUrl(platform, handle) {
  const trimmed = handle.trim();
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("mailto:")
  ) {
    return trimmed;
  }
  if (platform === "Email") {
    return `mailto:${trimmed}`;
  }
  const cleanHandle = trimmed.replace(/^@/, "");
  const match = PLATFORMS.find((p) => p.id === platform);
  return match ? `${match.prefix}${cleanHandle}` : `https://${cleanHandle}`;
}

export default function OnboardingSocialPage() {
  const router = useRouter();
  const { update } = useSession();

  const [selectedPlatform, setSelectedPlatform] = useState("X / Twitter");
  const [handle, setHandle] = useState("");
  const [links, setLinks] = useState([]);
  const [saving, setSaving] = useState(false);
  const [skipping, setSkipping] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/profile")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && Array.isArray(data?.profile?.socialLinks)) {
          setLinks(data.profile.socialLinks);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const handleAddLink = () => {
    const trimmed = handle.trim();
    if (!trimmed) return;
    setError("");
    const url = buildSocialUrl(selectedPlatform, trimmed);
    setLinks((prev) => [
      ...prev,
      {
        platform: selectedPlatform,
        handle: trimmed,
        url,
        clicks: 0,
      },
    ]);
    setHandle("");
  };

  const handleRemoveLink = (index) => {
    setLinks((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving || skipping) return;
    setError("");

    let finalLinks = links;
    if (handle.trim()) {
      finalLinks = [
        ...links,
        {
          platform: selectedPlatform,
          handle: handle.trim(),
          url: buildSocialUrl(selectedPlatform, handle.trim()),
          clicks: 0,
        },
      ];
    }

    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          socialLinks: finalLinks,
          onboardingStep: "project",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save social links.");
        setSaving(false);
        return;
      }

      await update({});
      router.push("/onboarding/project");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setSaving(false);
    }
  };

  const handleSkip = async () => {
    if (saving || skipping) return;
    setError("");
    setSkipping(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ onboardingStep: "project" }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Unable to skip right now.");
        setSkipping(false);
        return;
      }

      await update({});
      router.push("/onboarding/project");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setSkipping(false);
    }
  };

  return (
    <div className="dark flex min-h-screen flex-col items-center justify-center bg-[#09090B] px-4 py-12 text-zinc-100">
      <Card className="w-full max-w-[440px] rounded-xl border-zinc-800 bg-zinc-900/70 p-7 shadow-2xs">
        <div className="mb-6 text-center">
          <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            Step 2 of 3
          </p>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-100">
            Add your social links
          </h1>
          <p className="mt-1 text-xs text-zinc-400">
            Connect where people can follow and reach you
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Platform selector */}
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs font-medium text-zinc-300">
              Platform
            </Label>
            <div className="grid grid-cols-3 gap-1.5">
              {PLATFORMS.map(({ id, label, Icon }) => {
                const active = selectedPlatform === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSelectedPlatform(id)}
                    className={`flex items-center justify-center gap-1.5 rounded-md border px-2.5 py-2 text-xs font-medium transition ${
                      active
                        ? "border-indigo-500/60 bg-indigo-500/15 text-indigo-300"
                        : "border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Handle / URL */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="handle" className="text-xs font-medium text-zinc-300">
              Handle or URL
            </Label>
            <div className="flex gap-2">
              <Input
                id="handle"
                type="text"
                placeholder="@username or full URL"
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddLink();
                  }
                }}
                className="h-9 flex-1 border-zinc-800 bg-zinc-950 text-sm text-zinc-100 placeholder:text-zinc-500 focus-visible:ring-zinc-700"
              />
              <Button
                type="button"
                variant="outline"
                onClick={handleAddLink}
                disabled={!handle.trim()}
                className="h-9 border-zinc-800 bg-zinc-950 px-3 text-xs font-medium text-zinc-200 hover:bg-zinc-800 hover:text-white disabled:opacity-40"
              >
                <Plus className="mr-1 h-3.5 w-3.5" />
                Add
              </Button>
            </div>
          </div>

          {/* Added links preview */}
          {links.length > 0 && (
            <div className="flex max-h-40 flex-col gap-1.5 overflow-y-auto rounded-lg border border-zinc-800 bg-zinc-950/70 p-2">
              {links.map((item, idx) => (
                <div
                  key={`${item.platform}-${item.handle}-${idx}`}
                  className="flex items-center justify-between gap-2 rounded-md bg-zinc-900/90 px-2.5 py-1.5 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <span className="font-medium text-zinc-200">
                      {item.platform}
                    </span>
                    <span className="mx-1.5 text-zinc-600">·</span>
                    <span className="truncate text-zinc-400">
                      {item.handle}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveLink(idx)}
                    aria-label="Remove social link"
                    className="rounded p-1 text-zinc-500 transition hover:bg-zinc-800 hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {error && <p className="text-xs text-rose-400">{error}</p>}

          <div className="mt-1 flex flex-col gap-2">
            <Button
              type="submit"
              disabled={saving || skipping}
              className="h-9 w-full bg-white text-xs font-semibold text-zinc-950 hover:bg-zinc-200 disabled:opacity-40"
            >
              {saving ? "Saving..." : "Save & continue"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={saving || skipping}
              onClick={handleSkip}
              className="h-8 w-full text-xs font-medium text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-200"
            >
              {skipping ? "Skipping..." : "Skip for now"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
