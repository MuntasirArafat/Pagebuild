"use client";

import { useEffect, useRef, useState } from "react";
import {
  Eye,
  Share2,
  Laptop,
  Globe,
  ChevronRight,
  Zap,
} from "lucide-react";
import {
  FaXTwitter,
  FaInstagram,
  FaYoutube,
  FaFacebook,
  FaGithub,
  FaGoogle,
} from "react-icons/fa6";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  buildXShareText,
  buildXShareUrl,
  dataUrlToFile,
  formatCompactCount,
  renderTrafficAchievementCanvas,
} from "@/lib/achievement-badge";

function StatIcon({ type }) {
  const iconClass = "h-4 w-4 text-zinc-300";
  switch (type) {
    case "eye":
      return <Eye className={iconClass} />;
    case "source":
      return <Share2 className={iconClass} />;
    case "laptop":
      return <Laptop className={iconClass} />;
    case "chrome":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 text-zinc-200" fill="none">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="12" cy="12" r="3.5" fill="currentColor" />
          <path
            d="M12 8.5h8.2M8.9 13.7L4.8 6.6M15.1 13.7L11 20.8"
            stroke="currentColor"
            strokeWidth="1.6"
          />
        </svg>
      );
    default:
      return <Globe className={iconClass} />;
  }
}

function ReferrerIcon({ type }) {
  switch (type) {
    case "x":
      return (
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] bg-zinc-900 text-white">
          <FaXTwitter className="h-3 w-3" />
        </span>
      );
    case "direct":
      return (
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] bg-zinc-200 text-zinc-700">
          <ChevronRight className="h-3 w-3" />
        </span>
      );
    case "instagram":
      return (
        <span
          className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] text-white"
          style={{
            background: "linear-gradient(45deg, #F58529, #DD2A7B, #8134AF)",
          }}
        >
          <FaInstagram className="h-3 w-3" />
        </span>
      );
    case "youtube":
      return (
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] bg-[#FF0000] text-white">
          <FaYoutube className="h-3 w-3" />
        </span>
      );
    case "indiedevs":
      return (
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] bg-zinc-900 text-[10px] font-bold text-white">
          I
        </span>
      );
    case "facebook":
      return (
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] bg-[#1877F2] text-white">
          <FaFacebook className="h-3 w-3" />
        </span>
      );
    case "bolt":
      return (
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] bg-amber-500 text-white">
          <Zap className="h-3 w-3 fill-white" />
        </span>
      );
    case "github":
      return (
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] bg-[#181717] text-white">
          <FaGithub className="h-3 w-3" />
        </span>
      );
    case "google":
      return (
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] bg-[#4285F4] text-white">
          <FaGoogle className="h-3 w-3" />
        </span>
      );
    default:
      return (
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] bg-zinc-700 text-white">
          <Globe className="h-3 w-3" />
        </span>
      );
  }
}

const RANGES = ["7D", "2W", "1M", "1Y"];

const EMPTY_RANGE = {
  maxY: 4,
  ticks: [0, 1, 2, 3, 4],
  startDate: "",
  endDate: "",
  data: [],
};

const DEFAULT_KPIS = [
  { id: "views", label: "Total views", value: "0", icon: "eye" },
  { id: "sources", label: "Unique sources", value: "0", icon: "source" },
  { id: "clicks", label: "Total clicks", value: "0", icon: "laptop" },
  { id: "projects", label: "Active projects", value: "0", icon: "chrome" },
];

export default function DashboardPage() {
  const [range, setRange] = useState("2W");
  const [showAllReferrers, setShowAllReferrers] = useState(false);
  const [sharedNotice, setSharedNotice] = useState(false);
  const sharingLockRef = useRef(false);
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState({
    username: "",
    todayViews: 0,
    kpis: DEFAULT_KPIS,
    visitsByRange: {},
    topReferrers: [],
  });

  useEffect(() => {
    let cancelled = false;
    const loadAnalytics = () => {
      fetch("/api/analytics", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!cancelled && data && !data.error) {
            setAnalytics(data);
          }
        })
        .catch(() => {})
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    };
    loadAnalytics();
    const onFocus = () => loadAnalytics();
    window.addEventListener("focus", onFocus);
    return () => {
      cancelled = true;
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  const kpis = analytics.kpis || DEFAULT_KPIS;
  const chartConfig = analytics.visitsByRange?.[range] || EMPTY_RANGE;
  const totalRangeVisits = chartConfig.data.reduce(
    (sum, bar) => sum + bar.value,
    0
  );
  const referrers = analytics.topReferrers || [];
  const visibleReferrers = showAllReferrers
    ? referrers
    : referrers.slice(0, 10);
  const maxReferrerVisits = referrers[0]?.visits || 1;

  const handleShare = async () => {
    if (sharingLockRef.current) return;
    sharingLockRef.current = true;
    setTimeout(() => {
      sharingLockRef.current = false;
    }, 1500);

    const todayViews = analytics.todayViews || 0;
    const totalViews = kpis?.[0]?.value || "0";
    const origin =
      typeof window !== "undefined" ? window.location.origin : "";
    const filename = `pagebuild-${analytics.username || "traffic"}-${todayViews}-views.png`;

    let dataUrl = "";
    let canvas = null;
    try {
      canvas = renderTrafficAchievementCanvas({
        username: analytics.username,
        todayViews,
        totalViews,
      });
      if (canvas) {
        dataUrl = canvas.toDataURL("image/png");
      }
    } catch {
      // Proceed even if canvas fails
    }

    // 1. Native Web Share API with PNG file (Safari / mobile / Edge)
    if (
      dataUrl &&
      typeof navigator !== "undefined" &&
      typeof navigator.share === "function" &&
      typeof navigator.canShare === "function"
    ) {
      try {
        const file = dataUrlToFile(dataUrl, filename);
        if (navigator.canShare({ files: [file] })) {
          const shareText = buildXShareText({
            username: analytics.username,
            todayViews,
            origin,
          });
          await navigator.share({
            files: [file],
            title: "Pagebuild Traffic Milestone",
            text: shareText,
          });
          setSharedNotice(true);
          setTimeout(() => setSharedNotice(false), 3000);
          return;
        }
      } catch (err) {
        if (err?.name === "AbortError") {
          return;
        }
        // Fall through to download + clipboard + X intent
      }
    }

    // 2. Fallback (Desktop Chrome/Firefox): download PNG + copy to clipboard + open X intent with OG milestone card
    if (dataUrl) {
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }

    if (
      canvas &&
      typeof ClipboardItem !== "undefined" &&
      navigator.clipboard?.write
    ) {
      canvas.toBlob((blob) => {
        if (!blob) return;
        navigator.clipboard
          .write([new ClipboardItem({ "image/png": blob })])
          .catch(() => {});
      }, "image/png");
    }

    const xUrl = buildXShareUrl({
      username: analytics.username,
      todayViews,
      totalViews,
      origin,
    });

    setSharedNotice(true);
    setTimeout(() => setSharedNotice(false), 3000);
    toast.success(
      "Achievement badge downloaded & copied! Paste (Cmd/Ctrl+V) or use the preview card on 𝕏."
    );

    if (typeof window !== "undefined") {
      const opened = window.open(xUrl, "_blank", "noopener,noreferrer");
      if (!opened) {
        window.location.assign(xUrl);
      }
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Page Title & Ranking Banner */}
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
            Analytics and visitor insights
          </h1>
          <p className="mt-0.5 text-xs text-zinc-400 sm:text-sm">
            Track portfolio traffic, top referrers, and visitor engagement.
          </p>
        </div>

        <button
          type="button"
          onClick={handleShare}
          className="flex max-w-full flex-wrap items-center gap-x-1.5 gap-y-1 rounded-lg border border-zinc-800/90 bg-zinc-900/80 px-3 py-1.5 text-left text-xs leading-snug text-zinc-300 shadow-2xs transition-all hover:border-zinc-700 hover:bg-zinc-800/80"
        >
          <span className="inline-flex items-center gap-1.5">
            <span className="shrink-0">🏆</span>
            <span>
              Today&apos;s traffic:{" "}
              <span className="font-semibold text-[#8CFF2F]">
                {formatCompactCount(analytics.todayViews || 0)}{" "}
                {(analytics.todayViews || 0) === 1 ? "view" : "views"}
              </span>
            </span>
          </span>
          <span className="hidden text-zinc-700 sm:inline">·</span>
          <span className="inline-flex items-center gap-1 whitespace-nowrap font-medium text-zinc-200">
            {sharedNotice ? "Badge saved! Opening 𝕏..." : "Share it on"}
            {!sharedNotice && (
              <span className="font-bold text-white">𝕏</span>
            )}
          </span>
        </button>
      </div>

      {/* 4 KPI Stat Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, idx) => (
              <Card
                key={idx}
                className="flex min-w-0 flex-row items-center justify-between gap-2 rounded-xl border-zinc-800/90 bg-zinc-900/60 px-4 py-3.5 sm:px-5 sm:py-4"
              >
                <div className="flex flex-col gap-2">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-7 w-14" />
                </div>
                <Skeleton className="h-9 w-9 rounded-lg" />
              </Card>
            ))
          : kpis.map((stat) => (
          <Card
            key={stat.id}
            className="flex min-w-0 flex-row items-center justify-between gap-2 rounded-xl border-zinc-800/90 bg-zinc-900/60 px-4 py-3.5 shadow-2xs ring-1 ring-inset ring-white/[0.03] transition-all hover:border-zinc-700/80 hover:bg-zinc-900/90 sm:px-5 sm:py-4"
          >
            <div className="flex min-w-0 flex-col gap-1">
              <span className="truncate text-[11px] font-medium text-zinc-400 sm:text-xs">
                {stat.label}
              </span>
              <span className="truncate text-lg font-bold tracking-tight text-white tabular-nums sm:text-2xl">
                {stat.value}
              </span>
            </div>
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-800/90 bg-zinc-950/90 ring-1 ring-white/[0.04] sm:h-9 sm:w-9">
              <StatIcon type={stat.icon} />
            </div>
          </Card>
        ))}
      </div>

      {/* Bottom 2-Column Section */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Visits over time */}
        <Card className="flex flex-col justify-between rounded-xl border-zinc-800/90 bg-zinc-900/60 p-4 shadow-2xs ring-1 ring-inset ring-white/[0.03] sm:p-5 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 sm:pb-5">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-zinc-100">
                Visits over time
              </h2>
              <span className="rounded-md border border-zinc-800 bg-zinc-950 px-2 py-0.5 text-[11px] font-medium text-zinc-400 tabular-nums">
                {formatCompactCount(totalRangeVisits)} visits
              </span>
            </div>

            <div className="flex items-center gap-1 rounded-lg border border-zinc-800/80 bg-zinc-950 p-0.5">
              {RANGES.map((item) => {
                const active = range === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setRange(item)}
                    className={cn(
                      "rounded-md px-2.5 py-1 text-[11px] font-semibold transition-all",
                      active
                        ? "bg-[#8CFF2F] text-zinc-950 shadow-xs"
                        : "text-zinc-400 hover:text-zinc-100"
                    )}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bar Chart */}
          <div className="flex flex-col gap-2">
            <div className="relative flex h-[230px] w-full">
              {/* Y-Axis Labels */}
              <div className="flex flex-col-reverse justify-between pr-3 pb-6 text-[11px] text-zinc-500 tabular-nums">
                {chartConfig.ticks.map((tick) => (
                  <span key={tick} className="leading-none">
                    {tick}
                  </span>
                ))}
              </div>

              {/* Plot Area */}
              <div className="relative flex h-full flex-1 flex-col">
                {/* Horizontal grid lines */}
                <div className="pointer-events-none absolute inset-0 bottom-6 flex flex-col-reverse justify-between">
                  {chartConfig.ticks.map((tick) => (
                    <div
                      key={tick}
                      className="w-full border-b border-dashed border-zinc-800"
                    />
                  ))}
                </div>

                {/* Bars */}
                <div className="relative z-10 flex h-[206px] items-end gap-1.5 pb-6 pt-1">
                  {chartConfig.data.map((bar) => {
                    const maxPlotPx = 178;
                    const barHeightPx =
                      bar.value > 0
                        ? Math.max(
                            Math.round((bar.value / chartConfig.maxY) * maxPlotPx),
                            8
                          )
                        : 3;
                    const showLabel =
                      bar.showTick !== undefined ? bar.showTick : true;
                    return (
                      <div
                        key={bar.label}
                        className="group relative flex h-full flex-1 flex-col items-center justify-end"
                      >
                        <Tooltip>
                          <TooltipTrigger className="flex w-full max-w-[26px] cursor-pointer items-end justify-center focus:outline-none">
                            <div
                              style={{
                                height: `${barHeightPx}px`,
                                background:
                                  bar.value > 0
                                    ? "linear-gradient(to top, #5AD414, #8CFF2F)"
                                    : "rgba(39, 39, 42, 0.7)",
                              }}
                              className="w-full rounded-t-[4px] transition-all duration-150 group-hover:brightness-110"
                            />
                          </TooltipTrigger>
                          <TooltipContent side="top" className="text-xs">
                            <span className="font-semibold">{bar.label}:</span>{" "}
                            {bar.value} visits
                          </TooltipContent>
                        </Tooltip>

                        {/* X-axis tick label */}
                        <span className="absolute -bottom-5 whitespace-nowrap text-[10px] text-zinc-400">
                          {showLabel ? bar.label : ""}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer date range */}
            <div className="flex items-center justify-between pt-2 text-[11px] text-zinc-400 tabular-nums">
              <span>{chartConfig.startDate}</span>
              <span>{chartConfig.endDate}</span>
            </div>
          </div>
        </Card>

        {/* Top Referrers */}
        <Card className="flex flex-col justify-start rounded-xl border-zinc-800 bg-zinc-900/70 p-4 shadow-2xs sm:p-5 lg:col-span-6">
          <div className="flex items-center justify-between gap-2 pb-4">
            <div className="flex items-baseline gap-1.5">
              <h2 className="text-[14px] font-semibold text-zinc-100">
                Unique Sources
              </h2>
              <span className="text-xs text-zinc-500">(Top 10)</span>
            </div>

            {referrers.length > 10 && (
              <button
                type="button"
                onClick={() => setShowAllReferrers((prev) => !prev)}
                className="shrink-0 whitespace-nowrap text-xs font-medium text-zinc-400 transition-colors hover:text-zinc-100"
              >
                {showAllReferrers ? (
                  "Show Less"
                ) : (
                  <>
                    See More{" "}
                    <span className="text-zinc-500">
                      (+{referrers.length - 10} more)
                    </span>
                  </>
                )}
              </button>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            {loading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <div
                  key={idx}
                  className="flex h-8 items-center justify-between gap-3 px-2"
                >
                  <div className="flex items-center gap-2.5">
                    <Skeleton className="h-5 w-5 rounded-[4px]" />
                    <Skeleton className="h-3.5 w-28" />
                  </div>
                  <Skeleton className="h-3.5 w-8" />
                </div>
              ))
            ) : visibleReferrers.length === 0 ? (
              <div className="flex h-44 items-center justify-center rounded-lg border border-dashed border-zinc-800 bg-zinc-950/50 px-4 text-center text-xs text-zinc-500">
                No visitor referrers yet. Share your Pagebuild link to start
                tracking traffic.
              </div>
            ) : (
              visibleReferrers.map((ref) => {
              const barPct = Math.max(
                (ref.visits / maxReferrerVisits) * 72,
                0
              );
              return (
                <div
                  key={ref.domain}
                  className="relative flex h-8 items-center justify-between gap-2 rounded-md px-2 text-[13px] transition-colors hover:bg-zinc-800/50"
                >
                  {ref.visits > 0 && (
                    <div
                      style={{ width: `${barPct}%` }}
                      className="pointer-events-none absolute inset-y-0.5 left-0 rounded-md bg-zinc-800/80"
                    />
                  )}

                  <div className="relative z-10 flex min-w-0 flex-1 items-center gap-2.5">
                    <ReferrerIcon type={ref.type} />
                    <span className="truncate font-medium text-zinc-200">
                      {ref.domain}
                    </span>
                  </div>

                  <span className="relative z-10 font-semibold text-zinc-100 tabular-nums">
                    {formatCompactCount(ref.visits)}
                  </span>
                </div>
              );
            })
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
