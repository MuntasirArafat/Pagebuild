"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { GripVertical, LayoutGrid, MousePointerClick } from "lucide-react";
import { toast } from "sonner";

const PROFILE_THEMES = [
  {
    id: "notion",
    name: "Notion Clean",
    description:
      "Clean Notion-style portfolio with underlined Skills & Projects tabs, minimal bordered cards, and light/dark toggle.",
    frameGradient:
      "bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-500",
    screenshot: "/images/themes/notion.png",
  },
  {
    id: "indiedevs",
    name: "Maker Bento",
    description:
      "2-column creator bento with profile sidebar, MRR badge, project visit cards, and GitHub contributions.",
    frameGradient: "bg-gradient-to-br from-sky-500 via-indigo-500 to-purple-500",
    screenshot: "/images/themes/indiedevs.png",
  },
  {
    id: "minimal",
    name: "Paper Mono",
    description:
      "Editorial single-column typography with hairline dividers, selected work list, and light/dark toggle.",
    frameGradient:
      "bg-gradient-to-br from-zinc-700 via-stone-600 to-amber-500/80",
    screenshot: "/images/themes/minimal.png",
  },
  {
    id: "spotlight",
    name: "Obsidian Glow",
    description:
      "Dark-first developer spotlight with indigo radial glow, glassmorphic cards, and GitHub activity.",
    frameGradient: "bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-400",
    screenshot: "/images/themes/spotlight.png",
  },
  {
    id: "ios-glass",
    name: "Liquid Glass",
    description:
      "Apple-inspired frosted liquid glass widgets, Dynamic Island pill, and light/dark wallpaper.",
    frameGradient: "bg-gradient-to-br from-pink-500 via-rose-400 to-amber-300",
    screenshot: "/images/themes/ios-glass.png",
  },
  {
    id: "custom",
    name: "Custom · Drag & Drop",
    description:
      "Open the 3-pane visual page builder to drag elements, edit styles, and design your own layout.",
    frameGradient:
      "bg-gradient-to-br from-[#8CFF2F] via-emerald-400 to-cyan-400",
    screenshot: "/images/themes/custom.png",
  },
];

export default function ThemePage() {
  const [selectedTheme, setSelectedTheme] = useState("indiedevs");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/profile")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.profile?.theme) {
          setSelectedTheme(data.profile.theme);
          localStorage.setItem("indiedevs_profile_theme", data.profile.theme);
          window.dispatchEvent(new Event("indiedevs-theme-change"));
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

  const handleSelectTheme = async (id) => {
    setSelectedTheme(id);
    localStorage.setItem("indiedevs_profile_theme", id);
    window.dispatchEvent(new Event("indiedevs-theme-change"));
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: id }),
      });
      if (!res.ok) {
        toast.error("Failed to update theme.");
        return;
      }
      toast.success("Theme updated.");
    } catch {
      toast.error("Network error while updating theme.");
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-zinc-100">
            Theme
          </h1>
          <p className="text-sm text-zinc-400">
            Choose a preset theme or open Custom to build with the visual drag &amp; drop builder.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {selectedTheme === "custom" && (
            <Link
              href="/theme/builder"
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#8CFF2F] px-3 text-xs font-semibold text-zinc-950 shadow-2xs transition-colors hover:bg-[#7CE822]"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Open Visual Builder</span>
            </Link>
          )}
        </div>
      </div>

      {/* Theme Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loading
          ? Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="flex flex-col gap-3 rounded-xl border border-zinc-800 bg-zinc-900/70 p-4"
              >
                <Skeleton className="aspect-[16/10] w-full rounded-lg" />
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-3 w-full" />
              </div>
            ))
          : PROFILE_THEMES.map((theme) => {
          const active = selectedTheme === theme.id;
          return (
            <div
              key={theme.id}
              role="button"
              tabIndex={0}
              onClick={() => handleSelectTheme(theme.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleSelectTheme(theme.id);
                }
              }}
              className={`flex cursor-pointer flex-col justify-between gap-3 rounded-xl border bg-zinc-900/70 p-4 text-left transition-all ${
                active
                  ? "border-[#8CFF2F] ring-2 ring-[#8CFF2F]/20"
                  : "border-zinc-800 hover:border-zinc-300"
              }`}
            >
              <div className="flex flex-col gap-3">
                {/* Distinct Drag & Drop customizer preview for "custom", real screenshots for presets */}
                {theme.id === "custom" ? (
                  <div
                    className="relative flex h-44 w-full flex-col justify-between overflow-hidden rounded-lg border-2 border-dashed border-[#8CFF2F]/50 bg-[#0B0B10] p-3.5"
                    style={{
                      backgroundImage:
                        "radial-gradient(rgba(140, 255, 47, 0.16) 1px, transparent 1px)",
                      backgroundSize: "14px 14px",
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#8CFF2F]/40 bg-[#8CFF2F]/15 px-2 py-0.5 text-[10px] font-semibold text-[#8CFF2F]">
                        <LayoutGrid className="h-3 w-3" />
                        Drag &amp; Drop Canvas
                      </span>
                      <span className="rounded bg-zinc-900 px-1.5 py-0.5 text-[10px] font-medium text-zinc-400 ring-1 ring-zinc-800">
                        Customizable
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900/95 px-2 py-1.5 text-[11px] font-medium text-zinc-200 shadow-sm">
                        <GripVertical className="h-3 w-3 shrink-0 text-zinc-500" />
                        <span>Profile Bio</span>
                      </div>
                      <div className="flex items-center gap-1.5 rounded-md border border-[#8CFF2F]/60 bg-[#8CFF2F]/15 px-2 py-1.5 text-[11px] font-medium text-white shadow-sm ring-2 ring-[#8CFF2F]/20">
                        <GripVertical className="h-3 w-3 shrink-0 text-[#8CFF2F]" />
                        <span>Projects Grid</span>
                        <MousePointerClick className="ml-auto h-3 w-3 shrink-0 text-[#8CFF2F]" />
                      </div>
                      <div className="flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900/95 px-2 py-1.5 text-[11px] font-medium text-zinc-200 shadow-sm">
                        <GripVertical className="h-3 w-3 shrink-0 text-zinc-500" />
                        <span>GitHub Card</span>
                      </div>
                      <div className="flex items-center justify-center rounded-md border border-dashed border-zinc-700 bg-zinc-950/60 px-2 py-1.5 text-[10px] font-medium text-zinc-500">
                        + Drop block here
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    className={`relative flex h-44 w-full items-center justify-center overflow-hidden rounded-lg p-3 ${theme.frameGradient}`}
                  >
                    <div className="h-full w-full overflow-hidden rounded-lg border border-white/20 bg-zinc-950 shadow-2xl">
                      <Image
                        src={theme.screenshot}
                        alt={`${theme.name} preview`}
                        width={1280}
                        height={800}
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-zinc-100">
                    {theme.name}
                  </span>
                  {active && (
                    <Badge className="bg-[#8CFF2F] text-[10px] font-semibold text-zinc-950">
                      Active
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-zinc-400">{theme.description}</p>
              </div>

              {theme.id === "custom" && (
                <Link
                  href="/theme/builder"
                  onClick={() => handleSelectTheme("custom")}
                  className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-md bg-[#8CFF2F] px-3 text-xs font-semibold text-zinc-950 transition-colors hover:bg-[#7CE822]"
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                  <span>Open Visual Builder</span>
                </Link>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
