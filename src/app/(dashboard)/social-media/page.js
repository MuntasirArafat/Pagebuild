"use client";

import { useEffect, useState } from "react";
import { formatCompactCount } from "@/lib/achievement-badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Check, Plus, Trash2, ExternalLink, Globe, Mail } from "lucide-react";
import { toast } from "sonner";
import {
  FaXTwitter,
  FaGithub,
  FaInstagram,
  FaYoutube,
  FaLinkedinIn,
  FaFacebook,
  FaTiktok,
  FaDiscord,
  FaDribbble,
  FaThreads,
  FaRedditAlien,
} from "react-icons/fa6";

const POPULAR_SOCIALS = [
  { platform: "X / Twitter", Icon: FaXTwitter, color: "#09090B", placeholder: "@username" },
  { platform: "GitHub", Icon: FaGithub, color: "#181717", placeholder: "github.com/username" },
  { platform: "Instagram", Icon: FaInstagram, color: "#E4405F", gradient: "linear-gradient(45deg, #F58529, #DD2A7B, #8134AF)", placeholder: "@username" },
  { platform: "YouTube", Icon: FaYoutube, color: "#FF0000", placeholder: "youtube.com/@channel" },
  { platform: "LinkedIn", Icon: FaLinkedinIn, color: "#0A66C2", placeholder: "linkedin.com/in/username" },
  { platform: "Facebook", Icon: FaFacebook, color: "#1877F2", placeholder: "facebook.com/username" },
  { platform: "TikTok", Icon: FaTiktok, color: "#09090B", placeholder: "@username" },
  { platform: "Discord", Icon: FaDiscord, color: "#5865F2", placeholder: "discord.gg/invite" },
  { platform: "Dribbble", Icon: FaDribbble, color: "#EA4C89", placeholder: "dribbble.com/username" },
  { platform: "Threads", Icon: FaThreads, color: "#09090B", placeholder: "@username" },
  { platform: "Reddit", Icon: FaRedditAlien, color: "#FF4500", placeholder: "u/username" },
  { platform: "Email", Icon: Mail, color: "#27272A", placeholder: "you@example.com" },
];

function SocialBrandBadge({ platform }) {
  const match = POPULAR_SOCIALS.find(
    (s) => s.platform.toLowerCase() === platform.toLowerCase()
  );
  if (!match) {
    return (
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-zinc-800 text-white">
        <Globe className="h-4 w-4" />
      </div>
    );
  }
  const { Icon, color, gradient } = match;
  return (
    <div
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-white shadow-2xs"
      style={{ background: gradient || color }}
    >
      <Icon className="h-4 w-4" />
    </div>
  );
}

export default function SocialMediaPage() {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [platform, setPlatform] = useState("");
  const [handle, setHandle] = useState("");

  useEffect(() => {
    let cancelled = false;
    const loadSocials = () => {
      fetch("/api/profile", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!cancelled && Array.isArray(data?.profile?.socialLinks)) {
            setLinks(data.profile.socialLinks);
          }
        })
        .catch(() => {})
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    };
    loadSocials();
    const onFocus = () => loadSocials();
    window.addEventListener("focus", onFocus);
    return () => {
      cancelled = true;
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  const persistLinks = async (nextLinks, successMsg = "Social links updated.") => {
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ socialLinks: nextLinks }),
      });
      if (!res.ok) {
        toast.error("Failed to save social links.");
        return;
      }
      toast.success(successMsg);
    } catch {
      toast.error("Network error while saving social links.");
    }
  };

  const addLink = async (e) => {
    e.preventDefault();
    if (!platform.trim() || !handle.trim()) return;
    const trimmed = handle.trim();
    const isEmail = platform.trim().toLowerCase() === "email";
    const url = isEmail
      ? trimmed.startsWith("mailto:")
        ? trimmed
        : `mailto:${trimmed}`
      : trimmed.startsWith("http://") || trimmed.startsWith("https://")
        ? trimmed
        : `https://${trimmed.replace(/^@/, "")}`;
    const addedPlatform = platform.trim();
    const nextLinks = [
      ...links,
      {
        platform: addedPlatform,
        handle: trimmed,
        url,
        clicks: 0,
      },
    ];
    setLinks(nextLinks);
    setPlatform("");
    setHandle("");
    await persistLinks(nextLinks, `${addedPlatform} link added.`);
  };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-zinc-100 sm:text-[22px]">
          Social Media
        </h1>
        <p className="text-sm text-zinc-400">
          Pick a popular platform or add a custom link to track clicks.
        </p>
      </div>

      <Card className="flex flex-col gap-3 rounded-xl border-zinc-800 bg-zinc-900/70 p-3.5 shadow-2xs sm:p-4">
        <span className="text-xs font-semibold text-zinc-300">
          Popular Social Media
        </span>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          {POPULAR_SOCIALS.map((item) => {
            const { Icon, color, gradient } = item;
            const isConnected = links.some(
              (l) => l.platform.toLowerCase() === item.platform.toLowerCase()
            );
            const isSelected = platform === item.platform;
            return (
              <button
                key={item.platform}
                type="button"
                onClick={() => {
                  setPlatform(item.platform);
                  setHandle("");
                }}
                className={`inline-flex min-w-0 items-center justify-between gap-2 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-all sm:justify-start ${
                  isSelected
                    ? "border-[#8CFF2F] bg-[#8CFF2F]/15 text-zinc-100 ring-2 ring-[#8CFF2F]/20"
                    : "border-zinc-800 bg-zinc-900/70 text-zinc-300 hover:bg-zinc-950"
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] text-white"
                    style={{ background: gradient || color }}
                  >
                    <Icon className="h-3 w-3" />
                  </span>
                  <span className="truncate">{item.platform}</span>
                </span>
                {isConnected ? (
                  <Check className="h-3 w-3 shrink-0 text-emerald-600" />
                ) : (
                  <Plus className="h-3 w-3 shrink-0 text-zinc-400" />
                )}
              </button>
            );
          })}
        </div>

        <form onSubmit={addLink} className="mt-1 flex flex-col gap-2.5 sm:flex-row">
          <Input
            placeholder="Platform (e.g. LinkedIn)"
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            className="sm:max-w-[200px]"
          />
          <Input
            placeholder={
              POPULAR_SOCIALS.find((s) => s.platform === platform)?.placeholder ||
              "Handle or URL (e.g. linkedin.com/in/emanuele)"
            }
            value={handle}
            onChange={(e) => setHandle(e.target.value)}
          />
          <Button
            type="submit"
            className="w-full shrink-0 gap-1.5 bg-[#8CFF2F] font-semibold text-zinc-950 hover:bg-[#7CE822] sm:w-auto"
          >
            <Plus className="h-4 w-4" />
            Add Link
          </Button>
        </form>
      </Card>

      <Card className="divide-y divide-zinc-800/80 rounded-xl border-zinc-800 bg-zinc-900/70 shadow-2xs">
        {loading ? (
          <div className="flex flex-col gap-3 py-2">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-8 w-8 rounded-md" />
                  <div className="flex flex-col gap-1.5">
                    <Skeleton className="h-3.5 w-24" />
                    <Skeleton className="h-3 w-36" />
                  </div>
                </div>
                <Skeleton className="h-6 w-16 rounded-md" />
              </div>
            ))}
          </div>
        ) : links.length === 0 ? (
          <div className="py-6 text-center text-xs text-zinc-500">
            No social links connected yet. Pick a platform above to add one.
          </div>
        ) : (
          links.map((item, idx) => (
          <div
            key={item._id || item.id || `${item.platform}-${idx}`}
            className="flex flex-col gap-3 px-3.5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-4"
          >
            <div className="flex min-w-0 items-center gap-3">
              <SocialBrandBadge platform={item.platform} />
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold text-zinc-100">
                  {item.platform}
                </div>
                <div className="truncate text-xs text-zinc-400">{item.handle}</div>
              </div>
            </div>
            <div className="flex items-center justify-between gap-2.5 sm:justify-end">
              <Badge variant="secondary" className="text-xs font-medium tabular-nums">
                {formatCompactCount(item.clicks)} clicks
              </Badge>
              <div className="flex items-center gap-1.5">
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-md p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-300"
                  aria-label={`Open ${item.platform}`}
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={async () => {
                    const nextLinks = links.filter((_, i) => i !== idx);
                    setLinks(nextLinks);
                    await persistLinks(nextLinks, `${item.platform} link removed.`);
                  }}
                  className="rounded-md p-1.5 text-zinc-400 hover:bg-red-500/15 hover:text-red-400"
                  aria-label={`Remove ${item.platform}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))
        )}
      </Card>
    </div>
  );
}
