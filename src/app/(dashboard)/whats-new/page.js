"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function WhatsNewPage() {
  const releases = [
    {
      version: "v2.6",
      date: "Nov 2026",
      title: "Notion Clean Theme & Featured Projects",
      description:
        "Added the minimal Notion Clean portfolio theme with Tabler icons, light/dark mode, and a Featured checkmark on Projects so you can highlight your top work.",
      tag: "New",
    },
    {
      version: "v2.5",
      date: "Nov 2026",
      title: "Traffic Milestone Cards & 𝕏 Sharing",
      description:
        "Click Today's traffic on the Dashboard to generate a milestone badge card with K/M/B view formatting, dynamic Open Graph previews, and one-click sharing to 𝕏.",
      tag: "Feature",
    },
    {
      version: "v2.4",
      date: "Nov 2026",
      title: "Custom OG Images, Password Protection & Visual Builder",
      description:
        "Upload custom Open Graph previews, protect private portfolios with a password, and design custom layouts with sandboxed developer blocks.",
      tag: "Pro & Scale",
    },
    {
      version: "v2.3",
      date: "Nov 2026",
      title: "Real-Time 14-Day Click Trends & Weekly Digest",
      description:
        "Project cards now compute live 14-day click velocity and 3-day rolling averages, paired with automated Monday analytics digests and verification emails.",
      tag: "Improved",
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight text-zinc-100">
          What&apos;s new
        </h1>
        <p className="text-sm text-zinc-400">
          Latest updates to Pagebuild themes, analytics, and portfolio tools.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        {releases.map((rel) => (
          <Card
            key={rel.version}
            className="flex flex-col gap-2 rounded-xl border-zinc-800 bg-zinc-900/70 p-5 shadow-2xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[11px] font-mono text-zinc-300">
                  {rel.version}
                </span>
                <span className="text-sm font-semibold text-zinc-100">
                  {rel.title}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-400">{rel.date}</span>
                <Badge
                  variant="secondary"
                  className="border border-zinc-700 bg-zinc-800 text-xs font-medium text-zinc-200"
                >
                  {rel.tag}
                </Badge>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-zinc-400">
              {rel.description}
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
}
