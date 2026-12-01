"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Lock } from "lucide-react";
import { IndieDevsProfileTheme } from "@/components/indiedevs-profile-theme";
import { NotionProfileTheme } from "@/components/notion-profile-theme";
import { MinimalProfileTheme } from "@/components/minimal-profile-theme";
import { SpotlightProfileTheme } from "@/components/spotlight-profile-theme";
import { IosGlassProfileTheme } from "@/components/ios-glass-profile-theme";
import { CustomProfileTheme } from "@/components/custom-profile-theme";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const VALID_THEMES = new Set([
  "notion",
  "indiedevs",
  "minimal",
  "spotlight",
  "ios-glass",
  "custom",
]);

const subscribeDemoTheme = (cb) => {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", cb);
  window.addEventListener("indiedevs-theme-change", cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener("indiedevs-theme-change", cb);
  };
};

const getDemoThemeSnapshot = () => {
  if (typeof window === "undefined") return "indiedevs";
  const saved = localStorage.getItem("indiedevs_profile_theme");
  return VALID_THEMES.has(saved) ? saved : "indiedevs";
};

const subscribeDemoStats = (cb) => {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", cb);
  window.addEventListener("indiedevs-demo-stats-change", cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener("indiedevs-demo-stats-change", cb);
  };
};

const getDemoStatsSnapshot = () => {
  if (typeof window === "undefined") return "{}";
  return localStorage.getItem("indiedevs_demo_stats") || "{}";
};

function PagebuildBrandingBadge() {
  return (
    <div className="pointer-events-none fixed right-4 bottom-4 z-40">
      <Link
        href="/"
        target="_blank"
        className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-zinc-200/80 bg-white/90 px-3 py-1 text-[11px] font-medium text-zinc-700 shadow-xs backdrop-blur-md transition hover:border-zinc-300 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900/90 dark:text-zinc-300"
      >
        <span className="flex h-3.5 w-3.5 items-center justify-center rounded-[3px] bg-zinc-950 text-[9px] font-bold text-white">
          P
        </span>
        <span>Built with Pagebuild</span>
      </Link>
    </div>
  );
}

export function PublicProfileClient({ rawUsername, initialData }) {
  const searchParams = useSearchParams();
  const [publicData, setPublicData] = useState(initialData);
  const [upvotedIds, setUpvotedIds] = useState(() => new Set());
  const [passwordInput, setPasswordInput] = useState("");
  const [unlockError, setUnlockError] = useState("");
  const [unlocking, setUnlocking] = useState(false);

  const isDemo = Boolean(initialData?.isDemoFallback);
  const demoLocalTheme = useSyncExternalStore(
    subscribeDemoTheme,
    getDemoThemeSnapshot,
    () => "indiedevs"
  );

  const isPreviewParam = searchParams.get("preview") === "1";
  const canPreviewOverride = Boolean(
    (isPreviewParam && publicData?.isOwner) || isDemo
  );

  const demoStatsJson = useSyncExternalStore(
    subscribeDemoStats,
    getDemoStatsSnapshot,
    () => "{}"
  );

  let effectivePublicData = publicData;
  let effectiveUpvotedIds = upvotedIds;
  if (isDemo && publicData) {
    try {
      const saved = JSON.parse(demoStatsJson || "{}");
      const projExtra = saved?.projects || {};
      const socialExtra = saved?.socials || {};
      const demoUpvotes = Array.isArray(saved?.upvotedIds)
        ? saved.upvotedIds
        : [];
      effectiveUpvotedIds = new Set(demoUpvotes);
      effectivePublicData = {
        ...publicData,
        profile: publicData.profile
          ? {
              ...publicData.profile,
              socialLinks: Array.isArray(publicData.profile.socialLinks)
                ? publicData.profile.socialLinks.map((s) => ({
                    ...s,
                    clicks: (s.clicks || 0) + (socialExtra[s.platform] || 0),
                  }))
                : publicData.profile.socialLinks,
            }
          : publicData.profile,
        projects: Array.isArray(publicData.projects)
          ? publicData.projects.map((p) => {
              const pid = p._id || p.id;
              return {
                ...p,
                clicks: (p.clicks || 0) + (projExtra[pid] || 0),
                upvotes:
                  (p.upvotes || 0) + (demoUpvotes.includes(pid) ? 1 : 0),
              };
            })
          : publicData.projects,
      };
    } catch {
      effectivePublicData = publicData;
    }
  }

  // Record a deduplicated view asynchronously on client mount & hydrate upvotedIds
  useEffect(() => {
    if (publicData?.passwordRequired || isPreviewParam) return;
    let cancelled = false;
    const extRef =
      typeof document !== "undefined" ? document.referrer || "" : "";
    fetch(
      `/api/public/${encodeURIComponent(rawUsername.toLowerCase())}?ref=${encodeURIComponent(extRef)}`,
      { cache: "no-store" }
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && Array.isArray(data?.upvotedProjectIds)) {
          setUpvotedIds(new Set(data.upvotedProjectIds));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [rawUsername, publicData?.passwordRequired, isPreviewParam]);

  const handleUnlock = async (e) => {
    e.preventDefault();
    if (!passwordInput.trim() || unlocking) return;
    setUnlockError("");
    setUnlocking(true);
    try {
      const res = await fetch(
        `/api/public/${encodeURIComponent(rawUsername.toLowerCase())}`,
        {
          headers: { "x-page-password": passwordInput },
          cache: "no-store",
        }
      );
      const data = await res.json();
      if (data?.passwordRequired) {
        setUnlockError("Incorrect password. Please try again.");
      } else if (data?.profile) {
        if (Array.isArray(data.upvotedProjectIds)) {
          setUpvotedIds(new Set(data.upvotedProjectIds));
        }
        setPublicData({
          ...publicData,
          status: "ok",
          passwordRequired: false,
          profile: data.profile,
          projects: data.projects || [],
        });
      }
    } catch {
      setUnlockError("Network error. Please try again.");
    } finally {
      setUnlocking(false);
    }
  };

  if (publicData?.passwordRequired) {
    return (
      <div className="dark flex min-h-screen flex-col items-center justify-center bg-[#09090B] px-4 py-12 text-zinc-100">
        <form
          onSubmit={handleUnlock}
          className="flex w-full max-w-sm flex-col gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/75 p-7 text-center shadow-xl"
        >
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-indigo-500/15 text-indigo-400">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-white">
              Protected Portfolio
            </h1>
            <p className="mt-1 text-xs text-zinc-400">
              Enter the password to view @{rawUsername.toLowerCase()}&apos;s
              portfolio.
            </p>
          </div>
          <Input
            type="password"
            placeholder="Enter password"
            value={passwordInput}
            onChange={(e) => setPasswordInput(e.target.value)}
            required
          />
          {unlockError && (
            <p className="text-xs text-rose-400">{unlockError}</p>
          )}
          <Button
            type="submit"
            disabled={unlocking}
            className="bg-[#5B5CE6] text-xs font-semibold text-white hover:bg-[#4D4ED6]"
          >
            {unlocking ? "Unlocking..." : "Unlock Portfolio"}
          </Button>
        </form>
      </div>
    );
  }

  const trackClick = (projectId = null, socialPlatform = null) => {
    // Do NOT count a click if the project has no destination URL
    if (projectId) {
      const targetProj = Array.isArray(effectivePublicData?.projects)
        ? effectivePublicData.projects.find(
            (p) => String(p._id || p.id) === String(projectId)
          )
        : null;
      if (!targetProj?.url || !String(targetProj.url).trim()) {
        return;
      }
    }

    if (isDemo && typeof window !== "undefined") {
      try {
        const saved = JSON.parse(
          localStorage.getItem("indiedevs_demo_stats") || "{}"
        );
        const next = {
          projects: { ...(saved.projects || {}) },
          socials: { ...(saved.socials || {}) },
          upvotedIds: Array.isArray(saved.upvotedIds) ? saved.upvotedIds : [],
        };
        if (projectId) {
          next.projects[projectId] = (next.projects[projectId] || 0) + 1;
        }
        if (socialPlatform) {
          next.socials[socialPlatform] =
            (next.socials[socialPlatform] || 0) + 1;
        }
        localStorage.setItem("indiedevs_demo_stats", JSON.stringify(next));
        window.dispatchEvent(new Event("indiedevs-demo-stats-change"));
      } catch {
        // ignore storage errors
      }
      return;
    }

    // Optimistically update project & social click counts in UI
    setPublicData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        profile:
          socialPlatform && prev.profile
            ? {
                ...prev.profile,
                socialLinks: Array.isArray(prev.profile.socialLinks)
                  ? prev.profile.socialLinks.map((s) =>
                      s.platform === socialPlatform
                        ? { ...s, clicks: (s.clicks || 0) + 1 }
                        : s
                    )
                  : prev.profile.socialLinks,
              }
            : prev.profile,
        projects:
          projectId && Array.isArray(prev.projects)
            ? prev.projects.map((p) =>
                String(p._id || p.id) === String(projectId)
                  ? { ...p, clicks: (p.clicks || 0) + 1 }
                  : p
              )
            : prev.projects,
      };
    });

    const endpoint = `/api/public/${encodeURIComponent(rawUsername.toLowerCase())}`;
    const payload = JSON.stringify({ projectId, socialPlatform });

    if (
      typeof navigator !== "undefined" &&
      typeof navigator.sendBeacon === "function"
    ) {
      const sent = navigator.sendBeacon(
        endpoint,
        new Blob([payload], { type: "application/json" })
      );
      if (sent) return;
    }

    fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => {});
  };

  const toggleUpvote = (projectId) => {
    if (!projectId) return;
    const pid = String(projectId);

    if (isDemo && typeof window !== "undefined") {
      try {
        const saved = JSON.parse(
          localStorage.getItem("indiedevs_demo_stats") || "{}"
        );
        const prevList = Array.isArray(saved.upvotedIds)
          ? saved.upvotedIds
          : [];
        const already = prevList.includes(pid);
        const nextList = already
          ? prevList.filter((x) => x !== pid)
          : [...prevList, pid];
        localStorage.setItem(
          "indiedevs_demo_stats",
          JSON.stringify({
            projects: { ...(saved.projects || {}) },
            socials: { ...(saved.socials || {}) },
            upvotedIds: nextList,
          })
        );
        window.dispatchEvent(new Event("indiedevs-demo-stats-change"));
      } catch {
        // ignore storage errors
      }
      return;
    }

    const already = upvotedIds.has(pid);
    setUpvotedIds((prev) => {
      const next = new Set(prev);
      if (already) next.delete(pid);
      else next.add(pid);
      return next;
    });

    setPublicData((prev) => {
      if (!prev || !Array.isArray(prev.projects)) return prev;
      return {
        ...prev,
        projects: prev.projects.map((p) =>
          String(p._id || p.id) === pid
            ? {
                ...p,
                upvotes: Math.max(0, (p.upvotes || 0) + (already ? -1 : 1)),
              }
            : p
        ),
      };
    });

    fetch(`/api/public/${encodeURIComponent(rawUsername.toLowerCase())}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        projectId: pid,
        action: already ? "unupvote" : "upvote",
      }),
      keepalive: true,
    }).catch(() => {});
  };

  const fallbackName =
    rawUsername.charAt(0).toUpperCase() + rawUsername.slice(1);
  const resolvedDisplayName =
    publicData?.profile?.displayName || fallbackName;

  const queryTheme = searchParams.get("theme");
  const resolvedTheme =
    canPreviewOverride && VALID_THEMES.has(queryTheme)
      ? queryTheme
      : isDemo
        ? demoLocalTheme
        : publicData?.profile?.theme || "indiedevs";

  const plan = publicData?.plan || "starter";

  if (resolvedTheme === "ios-glass") {
    return (
      <>
        <IosGlassProfileTheme
          displayName={resolvedDisplayName}
          rawUsername={rawUsername}
          profile={effectivePublicData?.profile}
          projects={effectivePublicData?.projects}
          onTrackClick={trackClick}
          onToggleUpvote={toggleUpvote}
          upvotedIds={effectiveUpvotedIds}
        />
        <PagebuildBrandingBadge />
      </>
    );
  }

  if (resolvedTheme === "custom") {
    return (
      <>
        <CustomProfileTheme
          displayName={resolvedDisplayName}
          rawUsername={rawUsername}
          profile={effectivePublicData?.profile}
          projects={effectivePublicData?.projects}
          onTrackClick={trackClick}
          onToggleUpvote={toggleUpvote}
          upvotedIds={effectiveUpvotedIds}
          isOwnerPreview={canPreviewOverride}
        />
        <PagebuildBrandingBadge />
      </>
    );
  }

  if (resolvedTheme === "notion") {
    return (
      <>
        <NotionProfileTheme
          displayName={resolvedDisplayName}
          rawUsername={rawUsername}
          profile={effectivePublicData?.profile}
          projects={effectivePublicData?.projects}
          onTrackClick={trackClick}
          onToggleUpvote={toggleUpvote}
          upvotedIds={effectiveUpvotedIds}
        />
        <PagebuildBrandingBadge />
      </>
    );
  }

  if (resolvedTheme === "minimal") {
    return (
      <>
        <MinimalProfileTheme
          displayName={resolvedDisplayName}
          rawUsername={rawUsername}
          profile={effectivePublicData?.profile}
          projects={effectivePublicData?.projects}
          onTrackClick={trackClick}
          onToggleUpvote={toggleUpvote}
          upvotedIds={effectiveUpvotedIds}
        />
        <PagebuildBrandingBadge />
      </>
    );
  }

  if (resolvedTheme === "spotlight") {
    return (
      <>
        <SpotlightProfileTheme
          displayName={resolvedDisplayName}
          rawUsername={rawUsername}
          profile={effectivePublicData?.profile}
          projects={effectivePublicData?.projects}
          onTrackClick={trackClick}
          onToggleUpvote={toggleUpvote}
          upvotedIds={effectiveUpvotedIds}
        />
        <PagebuildBrandingBadge />
      </>
    );
  }

  return (
    <>
      <IndieDevsProfileTheme
        displayName={resolvedDisplayName}
        rawUsername={rawUsername}
        profile={effectivePublicData?.profile}
        projects={effectivePublicData?.projects}
        onTrackClick={trackClick}
        onToggleUpvote={toggleUpvote}
        upvotedIds={effectiveUpvotedIds}
      />
      <PagebuildBrandingBadge />
    </>
  );
}
