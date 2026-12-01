"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { formatCompactCount } from "@/lib/achievement-badge";
import {
  BadgeCheck,
  MapPin,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Check,
  ThumbsUp,
  ChevronDown,
  Play,
  Sparkles,
  Image as ImageIcon,
  Sun,
  Moon,
  Plus,
  Trash2,
  Copy,
  Music,
  Globe,
  Quote,
  Star,
  ExternalLink,
  Building2,
  Code2,
} from "lucide-react";
import {
  FaXTwitter,
  FaInstagram,
  FaLinkedinIn,
  FaYoutube,
  FaGithub,
  FaFacebook,
  FaTiktok,
  FaDiscord,
  FaDribbble,
  FaThreads,
  FaRedditAlien,
  FaAws,
  FaJava,
} from "react-icons/fa6";
import {
  SiNextdotjs,
  SiReact,
  SiJavascript,
  SiTypescript,
  SiTailwindcss,
  SiSwift,
  SiNodedotjs,
  SiPython,
  SiPostgresql,
  SiDocker,
  SiFigma,
  SiGit,
  SiSupabase,
  SiVercel,
  SiGraphql,
  SiFirebase,
  SiCplusplus,
  SiC,
  SiLaravel,
  SiPhp,
  SiGo,
  SiRust,
  SiVuedotjs,
  SiAngular,
  SiMongodb,
  SiRedis,
  SiPrisma,
  SiFlutter,
  SiMysql,
  SiLinux,
} from "react-icons/si";
import { GithubCard } from "@/components/github-card";
import { DynamicLucideIcon } from "@/components/lucide-icon-picker";
import { formatMrrDisplay } from "@/lib/format-mrr";
import { cn } from "@/lib/utils";

export const FONT_FAMILY_MAP = {
  sans: "var(--font-sans), Inter, system-ui, sans-serif",
  serif: "Georgia, Cambria, 'Times New Roman', serif",
  mono: "var(--font-geist-mono), ui-monospace, monospace",
  system: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
};

export const DEFAULT_BUILDER_STATE = {
  surface: "light", // "light" | "gray" | "dark"
  pageBgColor: "",
  pageBgImage: "",
  fontFamily: "sans",
  maxContainerWidth: 920,
  sections: [
    {
      id: "sec-hero",
      type: "hero",
      name: "Profile Header",
      title: "",
      subtitle: "",
      heroLayout: "card",
      showAvatar: true,
      showLocation: true,
      showMrr: true,
      columns: 1,
      align: "left",
      contentWidth: "boxed",
      bgColor: "",
      paddingTop: 16,
      paddingBottom: 16,
      visibleDesktop: true,
      visibleTablet: true,
      visibleMobile: true,
    },
    {
      id: "sec-projects",
      type: "projects",
      name: "Projects Grid",
      title: "Projects",
      columns: 2,
      showStats: true,
      align: "left",
      contentWidth: "boxed",
      bgColor: "",
      paddingTop: 16,
      paddingBottom: 16,
      visibleDesktop: true,
      visibleTablet: true,
      visibleMobile: true,
    },
    {
      id: "sec-github",
      type: "github",
      name: "GitHub Activity",
      title: "GitHub",
      columns: 1,
      align: "left",
      contentWidth: "boxed",
      bgColor: "",
      paddingTop: 16,
      paddingBottom: 16,
      visibleDesktop: true,
      visibleTablet: true,
      visibleMobile: true,
    },
  ],
};

export const subscribeBuilder = (cb) => {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", cb);
  window.addEventListener("indiedevs-builder-change", cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener("indiedevs-builder-change", cb);
  };
};

let cachedRaw = null;
let cachedParsed = DEFAULT_BUILDER_STATE;

export function getBuilderSnapshot() {
  if (typeof window === "undefined") return DEFAULT_BUILDER_STATE;
  const raw = localStorage.getItem("indiedevs_builder_state");
  if (!raw) return DEFAULT_BUILDER_STATE;
  if (raw === cachedRaw) return cachedParsed;
  try {
    const parsed = JSON.parse(raw);
    cachedRaw = raw;
    cachedParsed = {
      surface: parsed.surface || "light",
      pageBgColor: parsed.pageBgColor || "",
      pageBgImage: parsed.pageBgImage || "",
      fontFamily: parsed.fontFamily || "sans",
      maxContainerWidth: parsed.maxContainerWidth || 920,
      sections: Array.isArray(parsed.sections)
        ? parsed.sections
        : DEFAULT_BUILDER_STATE.sections,
    };
    return cachedParsed;
  } catch {
    return DEFAULT_BUILDER_STATE;
  }
}

const SKILL_ICON_MAP = {
  "next.js": { Icon: SiNextdotjs, color: "currentColor" },
  nextjs: { Icon: SiNextdotjs, color: "currentColor" },
  react: { Icon: SiReact, color: "#0EA5E9" },
  javascript: { Icon: SiJavascript, color: "#EAB308" },
  typescript: { Icon: SiTypescript, color: "#3178C6" },
  "tailwind css": { Icon: SiTailwindcss, color: "#06B6D4" },
  tailwindcss: { Icon: SiTailwindcss, color: "#06B6D4" },
  swift: { Icon: SiSwift, color: "#F05138" },
  "swift / ios": { Icon: SiSwift, color: "#F05138" },
  "node.js": { Icon: SiNodedotjs, color: "#22C55E" },
  nodejs: { Icon: SiNodedotjs, color: "#22C55E" },
  python: { Icon: SiPython, color: "#3776AB" },
  postgresql: { Icon: SiPostgresql, color: "#4169E1" },
  mysql: { Icon: SiMysql, color: "#4479A1" },
  mongodb: { Icon: SiMongodb, color: "#16A34A" },
  redis: { Icon: SiRedis, color: "#DC382D" },
  prisma: { Icon: SiPrisma, color: "#2D3748" },
  docker: { Icon: SiDocker, color: "#2496ED" },
  aws: { Icon: FaAws, color: "#EA580C" },
  linux: { Icon: SiLinux, color: "currentColor" },
  figma: { Icon: SiFigma, color: "#F24E1E" },
  git: { Icon: SiGit, color: "#F05032" },
  supabase: { Icon: SiSupabase, color: "#10B981" },
  vercel: { Icon: SiVercel, color: "currentColor" },
  graphql: { Icon: SiGraphql, color: "#E10098" },
  firebase: { Icon: SiFirebase, color: "#F59E0B" },
  "c++": { Icon: SiCplusplus, color: "#00599C" },
  c: { Icon: SiC, color: "#283593" },
  laravel: { Icon: SiLaravel, color: "#FF2D20" },
  php: { Icon: SiPhp, color: "#777BB4" },
  java: { Icon: FaJava, color: "#EA580C" },
  go: { Icon: SiGo, color: "#00ADD8" },
  rust: { Icon: SiRust, color: "currentColor" },
  "vue.js": { Icon: SiVuedotjs, color: "#10B981" },
  angular: { Icon: SiAngular, color: "#DD0031" },
  flutter: { Icon: SiFlutter, color: "#02569B" },
};

const SOCIAL_ICON_MAP = {
  x: FaXTwitter,
  twitter: FaXTwitter,
  "x / twitter": FaXTwitter,
  github: FaGithub,
  instagram: FaInstagram,
  linkedin: FaLinkedinIn,
  youtube: FaYoutube,
  facebook: FaFacebook,
  tiktok: FaTiktok,
  discord: FaDiscord,
  dribbble: FaDribbble,
  threads: FaThreads,
  reddit: FaRedditAlien,
};

const FALLBACK_SKILLS = [
  "Next.js",
  "React",
  "TypeScript",
  "Tailwind CSS",
  "Node.js",
  "PostgreSQL",
];

const FALLBACK_PROJECTS = [
  {
    id: "sample-1",
    title: "Pagebuild Studio",
    description: "Visual developer portfolio & analytics platform.",
    visits: 240,
    upvotes: 18,
    url: "#",
  },
  {
    id: "sample-2",
    title: "Open Launch Kit",
    description: "Clean Next.js starter blocks & SaaS billing boilerplate.",
    visits: 185,
    upvotes: 12,
    url: "#",
  },
];

const FALLBACK_EXPERIENCE = [
  {
    id: "exp-1",
    role: "Founder & Product Engineer",
    company: "Independent Studio",
    period: "2024 — Present",
    summary: "Building developer tools, SaaS apps, and design systems.",
  },
  {
    id: "exp-2",
    role: "Full-Stack Developer",
    company: "Product Lab",
    period: "2022 — 2024",
    summary: "Shipped web applications with React, Next.js, and Node.js.",
  },
];

const FALLBACK_SOCIALS = [
  { platform: "X / Twitter", handle: "@username", url: "#" },
  { platform: "GitHub", handle: "github.com/username", url: "#" },
  { platform: "LinkedIn", handle: "linkedin.com/in/username", url: "#" },
];

export function normalizeColWidths(columns = 2, colWidths = null) {
  const count = Math.max(1, Math.min(4, Number(columns) || 2));
  if (Array.isArray(colWidths) && colWidths.length === count) {
    const nums = colWidths.map((n) => Math.max(10, Number(n) || 100 / count));
    const sum = nums.reduce((acc, v) => acc + v, 0) || 100;
    return nums.map((n) => Number(((n / sum) * 100).toFixed(2)));
  }
  return Array.from({ length: count }, () =>
    Number((100 / count).toFixed(2))
  );
}

export function normalizeGridColumns(section) {
  const count = Math.max(1, Math.min(4, Number(section?.columns) || 2));
  if (Array.isArray(section?.columnsData)) {
    const result = Array.from({ length: count }, (_, idx) => {
      const col = section.columnsData[idx];
      return Array.isArray(col) ? col.filter(Boolean) : [];
    });
    if (section.columnsData.length > count) {
      for (let i = count; i < section.columnsData.length; i += 1) {
        const extra = section.columnsData[i];
        if (Array.isArray(extra) && extra.length > 0) {
          result[count - 1] = [...result[count - 1], ...extra.filter(Boolean)];
        }
      }
    }
    return result;
  }

  // Backward compatibility with legacy single-item `slots` array
  if (Array.isArray(section?.slots)) {
    return Array.from({ length: count }, (_, idx) => {
      const item = section.slots[idx];
      return item ? [item] : [];
    });
  }

  return Array.from({ length: count }, () => []);
}

export function parseMediaUrl(rawUrl, options = {}) {
  if (!rawUrl || typeof rawUrl !== "string") return { kind: "empty", src: "" };
  const trimmed = rawUrl.trim();
  if (!trimmed) return { kind: "empty", src: "" };

  const { autoplay = false, loop = false, muted = false } = options;

  // Data URL checks
  if (trimmed.startsWith("data:audio/")) {
    return { kind: "audio", src: trimmed };
  }
  if (trimmed.startsWith("data:video/")) {
    return { kind: "video", src: trimmed };
  }

  // YouTube: watch?v=, youtu.be/, shorts/, embed/, live/
  const ytMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?.*v=|embed\/|shorts\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/i
  );
  if (ytMatch?.[1]) {
    const id = ytMatch[1];
    const params = new URLSearchParams({ rel: "0" });
    if (autoplay) {
      params.set("autoplay", "1");
      params.set("mute", "1");
    } else if (muted) {
      params.set("mute", "1");
    }
    if (loop) {
      params.set("loop", "1");
      params.set("playlist", id);
    }
    return {
      kind: "iframe",
      provider: "youtube",
      src: `https://www.youtube.com/embed/${id}?${params.toString()}`,
    };
  }

  // Vimeo
  const vimeoMatch = trimmed.match(
    /(?:vimeo\.com\/|player\.vimeo\.com\/video\/)(\d+)/i
  );
  if (vimeoMatch?.[1]) {
    const id = vimeoMatch[1];
    const params = new URLSearchParams();
    if (autoplay) {
      params.set("autoplay", "1");
      params.set("muted", "1");
    } else if (muted) {
      params.set("muted", "1");
    }
    if (loop) params.set("loop", "1");
    const qs = params.toString();
    return {
      kind: "iframe",
      provider: "vimeo",
      src: `https://player.vimeo.com/video/${id}${qs ? `?${qs}` : ""}`,
    };
  }

  // Loom
  const loomMatch = trimmed.match(
    /loom\.com\/(?:share|embed)\/([a-zA-Z0-9]+)/i
  );
  if (loomMatch?.[1]) {
    return {
      kind: "iframe",
      provider: "loom",
      src: `https://www.loom.com/embed/${loomMatch[1]}`,
    };
  }

  // Spotify (track, episode, playlist, album)
  const spotifyMatch = trimmed.match(
    /open\.spotify\.com\/(track|episode|playlist|album|show)\/([a-zA-Z0-9]+)/i
  );
  if (spotifyMatch?.[1] && spotifyMatch?.[2]) {
    return {
      kind: "audio-iframe",
      provider: "spotify",
      src: `https://open.spotify.com/embed/${spotifyMatch[1]}/${spotifyMatch[2]}`,
    };
  }

  // SoundCloud
  if (/soundcloud\.com\//i.test(trimmed)) {
    const normalized = trimmed.startsWith("http")
      ? trimmed
      : `https://${trimmed}`;
    return {
      kind: "audio-iframe",
      provider: "soundcloud",
      src: `https://w.soundcloud.com/player/?url=${encodeURIComponent(normalized)}&color=%235B5CE6&auto_play=false&visual=false`,
    };
  }

  // Audio file extension (.mp3, .wav, .ogg, .m4a, .aac, .flac)
  const cleanPath = trimmed.split("?")[0].split("#")[0].toLowerCase();
  if (/\.(mp3|wav|ogg|m4a|aac|flac)$/.test(cleanPath)) {
    return { kind: "audio", src: trimmed };
  }

  // Direct video file extension (.mp4, .webm, .mov, .m4v, .ogv)
  if (/\.(mp4|webm|mov|m4v|ogv)$/.test(cleanPath)) {
    return { kind: "video", src: trimmed };
  }

  // Uploaded asset path or generic URL
  if (trimmed.startsWith("/uploads/")) {
    return { kind: "video", src: trimmed };
  }

  // Generic https URL fallback: if embed/player URL, treat as iframe; else video
  const normalizedUrl =
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("/")
      ? trimmed
      : `https://${trimmed}`;

  if (/embed|player/i.test(normalizedUrl)) {
    return { kind: "iframe", provider: "embed", src: normalizedUrl };
  }

  return { kind: "video", src: normalizedUrl };
}

const SAFE_CSS_PROPS = new Set([
  "border",
  "borderTop",
  "borderRight",
  "borderBottom",
  "borderLeft",
  "borderColor",
  "borderWidth",
  "borderStyle",
  "borderRadius",
  "boxShadow",
  "backgroundColor",
  "color",
  "opacity",
  "padding",
  "paddingTop",
  "paddingBottom",
  "paddingLeft",
  "paddingRight",
  "margin",
  "marginTop",
  "marginBottom",
  "maxWidth",
  "minHeight",
  "textAlign",
  "fontSize",
  "fontWeight",
  "letterSpacing",
  "lineHeight",
]);

function parseCustomCss(cssText) {
  if (!cssText || typeof cssText !== "string") return {};
  const style = {};
  cssText.split(";").forEach((rule) => {
    const idx = rule.indexOf(":");
    if (idx === -1) return;
    const rawProp = rule.slice(0, idx).trim().toLowerCase();
    const val = rule.slice(idx + 1).trim();
    if (!rawProp || !val) return;
    if (/url\s*\(|expression\s*\(|javascript:|@import|fixed/i.test(val)) {
      return;
    }
    const camelProp = rawProp.replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
    if (!SAFE_CSS_PROPS.has(camelProp)) return;
    style[camelProp] = val;
  });
  return style;
}

function getFaviconUrl(rawUrl) {
  if (!rawUrl || rawUrl === "#") return "";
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

function EditableText({
  as: Tag = "span",
  value,
  editable,
  onSave,
  className,
  placeholder,
}) {
  if (!editable) {
    if (!value && !placeholder) return null;
    return <Tag className={className}>{value || placeholder}</Tag>;
  }
  return (
    <Tag
      contentEditable
      suppressContentEditableWarning
      draggable={false}
      onDragStart={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      onBlur={(e) => {
        const next = e.currentTarget.textContent ?? "";
        if (next !== (value || "") && onSave) onSave(next);
      }}
      className={cn(
        "cursor-text rounded-[3px] outline-none focus:bg-[#5B5CE6]/5 focus:ring-1 focus:ring-[#5B5CE6]",
        !value && "opacity-60",
        className
      )}
    >
      {value || placeholder}
    </Tag>
  );
}

function ResizableGridSection({
  section,
  displayName,
  rawUsername,
  profile,
  projects,
  onTrackClick,
  onToggleUpvote,
  upvotedIds,
  isDark,
  editable,
  previewDevice,
  onUpdate,
  onToggleDark,
  selectedId,
  onSelectChild,
  onDropIntoSlot,
  onUpdateChild,
  onDeleteChild,
  onMoveChild,
  onDuplicateChild,
}) {
  const containerRef = useRef(null);
  const count = Math.max(1, Math.min(4, Number(section.columns) || 2));
  const columnsData = normalizeGridColumns(section);
  const baseWidths = normalizeColWidths(count, section.colWidths);
  const [dragState, setDragState] = useState(null); // { dividerIdx, widths }
  const [dragOverCol, setDragOverCol] = useState(null);

  const activeWidths =
    dragState && dragState.widths.length === count
      ? dragState.widths
      : baseWidths;

  const gap = section.gridGap ?? 16;
  const vAlignMap = {
    start: "items-start",
    center: "items-center",
    end: "items-end",
    stretch: "items-stretch",
  };
  const gridVAlign = vAlignMap[section.gridAlign || "stretch"] || "items-stretch";
  const isStackedMobile = previewDevice === "mobile";

  const startResize = (e, dividerIdx) => {
    if (!editable || isStackedMobile) return;
    e.preventDefault();
    e.stopPropagation();
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;

    const totalGap = (count - 1) * gap;
    const usableWidth = Math.max(120, rect.width - totalGap);
    const startX = e.clientX;
    const initial = [...baseWidths];
    const pairTotal = initial[dividerIdx] + initial[dividerIdx + 1];
    let latestWidths = initial;

    setDragState({ dividerIdx, widths: initial });

    const handleMove = (moveEvt) => {
      const dx = moveEvt.clientX - startX;
      const deltaPct = (dx / usableWidth) * 100;
      const minPct = Math.min(12, pairTotal / 3);
      const nextLeft = Math.max(
        minPct,
        Math.min(pairTotal - minPct, initial[dividerIdx] + deltaPct)
      );
      const nextRight = pairTotal - nextLeft;
      const updated = [...initial];
      updated[dividerIdx] = Number(nextLeft.toFixed(1));
      updated[dividerIdx + 1] = Number(nextRight.toFixed(1));
      latestWidths = updated;
      setDragState({ dividerIdx, widths: updated });
    };

    const handleUp = () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      setDragState(null);
      onUpdate?.({ colWidths: latestWidths });
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
  };

  const resetEqualWidths = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onUpdate?.({ colWidths: normalizeColWidths(count, null) });
  };

  if (!editable) {
    return (
      <div
        className={cn("flex w-full flex-col sm:flex-row", gridVAlign)}
        style={{ gap: `${gap}px` }}
      >
        {columnsData.map((colItems, colIdx) => (
          <div
            key={colIdx}
            style={{ "--col-grow": activeWidths[colIdx] ?? 100 / count }}
            className="flex w-full min-w-0 flex-col gap-3 sm:w-auto sm:basis-0 sm:[flex-grow:var(--col-grow)]"
          >
            {colItems.map((child) => (
              <SectionRenderer
                key={child.id}
                section={child}
                displayName={displayName}
                rawUsername={rawUsername}
                profile={profile}
                projects={projects}
                onTrackClick={onTrackClick}
                onToggleUpvote={onToggleUpvote}
                upvotedIds={upvotedIds}
                isDark={isDark}
                editable={false}
                onToggleDark={onToggleDark}
              />
            ))}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative flex w-full",
        isStackedMobile ? "flex-col" : "flex-row",
        gridVAlign
      )}
      style={isStackedMobile ? { gap: `${gap}px` } : undefined}
    >
      {columnsData.map((colItems, colIdx) => {
        const colPct = activeWidths[colIdx] ?? 100 / count;
        const isLast = colIdx === count - 1;
        const isResizingThis = dragState?.dividerIdx === colIdx;
        const isDropTarget = dragOverCol === colIdx;

        return (
          <div
            key={colIdx}
            className="contents"
          >
            <div
              onDragOver={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (dragOverCol !== colIdx) setDragOverCol(colIdx);
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) {
                  setDragOverCol((prev) => (prev === colIdx ? null : prev));
                }
              }}
              onDrop={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setDragOverCol(null);
                onDropIntoSlot?.(section.id, colIdx);
              }}
              style={
                isStackedMobile
                  ? undefined
                  : { flexGrow: colPct, flexShrink: 1, flexBasis: 0 }
              }
              className={cn(
                "relative flex min-w-0 flex-col gap-2.5 rounded-xl transition-colors",
                isDropTarget && "ring-2 ring-[#5B5CE6] bg-[#5B5CE6]/5"
              )}
            >
              {colItems.map((child, itemIdx) => {
                const childSelected = selectedId === child.id;
                return (
                  <div
                    key={child.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectChild?.(child.id);
                    }}
                    className={cn(
                      "group/slot relative rounded-xl transition-all",
                      childSelected
                        ? "ring-2 ring-[#5B5CE6]"
                        : "hover:ring-1 hover:ring-[#5B5CE6]/50"
                    )}
                  >
                    <div
                      className={cn(
                        "absolute -top-2.5 right-2 z-20 flex items-center gap-0.5 rounded-md border border-zinc-200 bg-white px-1 py-0.5 text-zinc-500 shadow-xs transition-opacity",
                        childSelected
                          ? "opacity-100"
                          : "opacity-0 group-hover/slot:opacity-100"
                      )}
                    >
                      {colItems.length > 1 && itemIdx > 0 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onMoveChild?.(section.id, colIdx, itemIdx, -1);
                          }}
                          title="Move up"
                          className="p-0.5 hover:text-zinc-900"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                      )}
                      {colItems.length > 1 && itemIdx < colItems.length - 1 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onMoveChild?.(section.id, colIdx, itemIdx, 1);
                          }}
                          title="Move down"
                          className="p-0.5 hover:text-zinc-900"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                      )}
                      {onDuplicateChild && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDuplicateChild?.(section.id, colIdx, child.id);
                          }}
                          title="Duplicate element"
                          className="p-0.5 hover:text-[#5B5CE6]"
                        >
                          <Copy className="h-3 w-3" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteChild?.(section.id, colIdx, child.id);
                        }}
                        aria-label="Remove element from grid"
                        title="Remove element"
                        className="p-0.5 hover:text-red-600"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>

                    <SectionRenderer
                      section={child}
                      displayName={displayName}
                      rawUsername={rawUsername}
                      profile={profile}
                      projects={projects}
                      onTrackClick={onTrackClick}
                      onToggleUpvote={onToggleUpvote}
                      upvotedIds={upvotedIds}
                      isDark={isDark}
                      editable={editable}
                      previewDevice={previewDevice}
                      selectedId={selectedId}
                      onSelectChild={onSelectChild}
                      onUpdate={(patch) =>
                        onUpdateChild?.(section.id, colIdx, patch, child.id)
                      }
                      onToggleDark={onToggleDark}
                    />
                  </div>
                );
              })}

              {colItems.length === 0 ? (
                <div
                  className={cn(
                    "flex min-h-[104px] flex-1 flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed p-4 text-center transition-colors",
                    isDark
                      ? "border-zinc-700 bg-zinc-900/40 text-zinc-400 hover:border-[#5B5CE6]"
                      : "border-zinc-300 bg-zinc-50/70 text-zinc-400 hover:border-[#5B5CE6] hover:bg-indigo-50/30"
                  )}
                >
                  <Plus className="h-4 w-4" />
                  <span className="text-[11px] font-medium">
                    Drop element ({Math.round(colPct)}%)
                  </span>
                </div>
              ) : (
                <div
                  className={cn(
                    "flex items-center justify-center gap-1 rounded-lg border border-dashed py-1.5 text-[10px] font-medium opacity-0 transition-opacity hover:opacity-100",
                    isDropTarget && "opacity-100 border-[#5B5CE6] text-[#5B5CE6]",
                    isDark
                      ? "border-zinc-800 text-zinc-500"
                      : "border-zinc-200 text-zinc-400"
                  )}
                >
                  <Plus className="h-3 w-3" />
                  <span>Drop more</span>
                </div>
              )}
            </div>

            {/* Draggable Vertical Column Divider Line */}
            {!isLast && !isStackedMobile && (
              <div
                style={{ width: `${gap}px` }}
                className="relative shrink-0 self-stretch select-none"
              >
                <div
                  role="separator"
                  aria-orientation="vertical"
                  title="Drag line to resize columns · Double-click to reset"
                  draggable={false}
                  onDragStart={(e) => e.preventDefault()}
                  onMouseDown={(e) => e.stopPropagation()}
                  onClick={(e) => e.stopPropagation()}
                  onDoubleClick={resetEqualWidths}
                  onPointerDown={(e) => startResize(e, colIdx)}
                  className="group/resizer absolute inset-y-0 left-1/2 z-30 flex w-4 -translate-x-1/2 cursor-col-resize items-center justify-center"
                >
                  <div
                    className={cn(
                      "h-full w-[2px] rounded-full transition-colors",
                      isResizingThis
                        ? "bg-[#5B5CE6]"
                        : isDark
                          ? "bg-zinc-700/80 group-hover/resizer:bg-[#5B5CE6]"
                          : "bg-zinc-300/90 group-hover/resizer:bg-[#5B5CE6]"
                    )}
                  />
                  <div
                    className={cn(
                      "absolute top-1/2 flex h-7 w-3 -translate-y-1/2 items-center justify-center rounded-full border shadow-2xs transition-all",
                      isResizingThis
                        ? "scale-110 border-[#5B5CE6] bg-[#5B5CE6] text-white"
                        : isDark
                          ? "border-zinc-700 bg-zinc-900 text-zinc-400 group-hover/resizer:border-[#5B5CE6] group-hover/resizer:text-[#5B5CE6]"
                          : "border-zinc-300 bg-white text-zinc-400 group-hover/resizer:border-[#5B5CE6] group-hover/resizer:text-[#5B5CE6]"
                    )}
                  >
                    <span className="h-2.5 w-[2px] rounded-full bg-current" />
                  </div>

                  {isResizingThis && (
                    <div className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 rounded-md bg-zinc-900 px-2 py-0.5 font-mono text-[10px] font-medium whitespace-nowrap text-white shadow-md">
                      {Math.round(activeWidths[colIdx])}% ·{" "}
                      {Math.round(activeWidths[colIdx + 1])}%
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function SectionRenderer({
  section,
  displayName = "Your Name",
  rawUsername = "username",
  profile = null,
  projects = null,
  onTrackClick = null,
  onToggleUpvote = null,
  upvotedIds = null,
  isDark = false,
  editable = false,
  previewDevice = "desktop",
  onUpdate = null,
  onToggleDark = null,
  selectedId = null,
  onSelectChild = null,
  onDropIntoSlot = null,
  onUpdateChild = null,
  onDeleteChild = null,
  onMoveChild = null,
  onDuplicateChild = null,
}) {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [openAcc, setOpenAcc] = useState(0);

  const resolvedName =
    profile?.displayName ||
    (displayName && displayName !== "Emanuele Di Pietro"
      ? displayName
      : profile?.username || displayName || "Creator");
  const initials = (resolvedName || "CR").slice(0, 2).toUpperCase();
  const handle = `@${(profile?.username || rawUsername || "username").toLowerCase()}`;
  const avatarUrl = section.avatarUrl || profile?.avatarUrl || "";
  const locationText =
    section.locationText !== undefined
      ? section.locationText
      : profile?.location || "";
  const mrrText = section.mrrText !== undefined ? section.mrrText : profile?.mrr || "";
  const formattedMrr = formatMrrDisplay(mrrText);

  const alignClass =
    section.align === "center"
      ? "text-center items-center"
      : section.align === "right"
        ? "text-right items-end"
        : "text-left items-start";

  const colClass =
    section.columns === 4
      ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
      : section.columns === 3
        ? "grid-cols-1 sm:grid-cols-3"
        : section.columns === 2
          ? "grid-cols-1 sm:grid-cols-2"
          : "grid-cols-1";

  const cardSurface = isDark
    ? "border-zinc-800 bg-zinc-900 text-zinc-100"
    : "border-zinc-200/90 bg-white text-zinc-900";

  const blockStyleClass = (() => {
    switch (section.blockStyle) {
      case "bordered":
        return isDark
          ? "border border-zinc-700 bg-zinc-900/50 px-4"
          : "border border-zinc-200 bg-white px-4";
      case "elevated":
        return isDark
          ? "border border-zinc-800 bg-zinc-900 shadow-lg px-4"
          : "border border-zinc-200/80 bg-white shadow-md px-4";
      case "accent":
        return isDark
          ? "border border-[#5B5CE6]/60 bg-indigo-950/20 px-4"
          : "border border-[#5B5CE6]/40 bg-indigo-50/30 px-4";
      case "tinted":
        return isDark ? "bg-zinc-900/80 px-4" : "bg-zinc-100/80 px-4";
      case "gradient":
        return isDark
          ? "border border-zinc-800 bg-gradient-to-br from-indigo-950/60 via-zinc-900 to-purple-950/40 px-4"
          : "border border-indigo-100 bg-gradient-to-br from-indigo-50/70 via-white to-purple-50/70 px-4";
      default:
        return section.type === "grid" ? "px-0" : "px-2";
    }
  })();

  const contentWidthClass =
    section.contentWidth === "narrow"
      ? "mx-auto max-w-xl"
      : section.contentWidth === "full"
        ? "w-full"
        : "w-full";

  const hasCustomBg =
    section.bgColor &&
    section.bgColor !== "transparent" &&
    !(isDark && section.bgColor === "#ffffff" && !section.forceBg);

  const wrapperStyle = {
    paddingTop: `${section.paddingTop ?? 16}px`,
    paddingBottom: `${section.paddingBottom ?? 16}px`,
    paddingLeft:
      section.paddingX !== undefined ? `${section.paddingX}px` : undefined,
    paddingRight:
      section.paddingX !== undefined ? `${section.paddingX}px` : undefined,
    borderRadius:
      section.borderRadius !== undefined
        ? `${section.borderRadius}px`
        : undefined,
    backgroundColor: hasCustomBg ? section.bgColor : undefined,
    color: section.textColor || undefined,
    borderColor: section.borderColor || undefined,
    borderWidth: section.borderColor ? "1px" : undefined,
    borderStyle: section.borderColor ? "solid" : undefined,
    ...parseCustomCss(section.customCss),
  };

  const renderInner = () => {
    switch (section.type) {
      case "hero": {
        const heroTitle =
          section.title && section.title !== "Emanuele Di Pietro"
            ? section.title
            : resolvedName;
        const heroBio =
          section.subtitle &&
          !section.subtitle.startsWith("iOS & Web App Founder. Apple Developer")
            ? section.subtitle
            : profile?.bio ||
              section.subtitle ||
              "Product-focused developer building fast web & mobile apps.";
        const layout = section.heroLayout || "card";
        const isCentered = layout === "centered" || section.align === "center";

        return (
          <div
            className={cn(
              layout === "minimal"
                ? "py-2"
                : cn("rounded-xl border p-5 shadow-2xs", cardSurface),
              isCentered && "flex flex-col items-center text-center"
            )}
          >
            <div
              className={cn(
                "flex items-center gap-4",
                isCentered && "flex-col items-center gap-3"
              )}
            >
              {section.showAvatar !== false &&
                (avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={avatarUrl}
                    alt={heroTitle}
                    className="h-16 w-16 shrink-0 rounded-full border border-zinc-200/60 object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#5B5CE6] to-indigo-800 text-lg font-bold text-white">
                    {initials}
                  </div>
                ))}
              <div className={cn(isCentered && "flex flex-col items-center")}>
                <div className="flex flex-wrap items-center gap-1.5">
                  <EditableText
                    as="h1"
                    value={heroTitle}
                    editable={editable}
                    onSave={(val) => onUpdate?.({ title: val })}
                    className="text-xl font-bold tracking-tight"
                  />
                  <BadgeCheck className="h-4 w-4 shrink-0 fill-amber-400 text-white" />
                  {section.showMrr !== false &&
                    formattedMrr &&
                    profile?.preferences?.showMrr !== false && (
                      <span className="ml-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                        {/mrr|\/m/i.test(formattedMrr)
                          ? formattedMrr
                          : `${formattedMrr} MRR`}
                      </span>
                    )}
                </div>
                <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-zinc-400">
                  <span>{handle}</span>
                  {section.showLocation !== false && locationText && (
                    <>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {locationText}
                      </span>
                    </>
                  )}
                </p>
              </div>
            </div>
            <EditableText
              as="p"
              value={heroBio}
              placeholder="Write your bio here..."
              editable={editable}
              onSave={(val) => onUpdate?.({ subtitle: val })}
              className={cn(
                "mt-3 block text-sm leading-relaxed",
                isDark ? "text-zinc-300" : "text-zinc-600"
              )}
            />
          </div>
        );
      }

      case "grid":
        return (
          <ResizableGridSection
            section={section}
            displayName={displayName}
            rawUsername={rawUsername}
            profile={profile}
            projects={projects}
            onTrackClick={onTrackClick}
            onToggleUpvote={onToggleUpvote}
            upvotedIds={upvotedIds}
            isDark={isDark}
            editable={editable}
            previewDevice={previewDevice}
            onUpdate={onUpdate}
            onToggleDark={onToggleDark}
            selectedId={selectedId}
            onSelectChild={onSelectChild}
            onDropIntoSlot={onDropIntoSlot}
            onUpdateChild={onUpdateChild}
            onDeleteChild={onDeleteChild}
            onMoveChild={onMoveChild}
            onDuplicateChild={onDuplicateChild}
          />
        );

      case "theme-toggle": {
        const variant = section.toggleVariant || "switch";
        return (
          <div className={cn("flex flex-col", alignClass)}>
            {variant === "icon" ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleDark?.();
                }}
                aria-label="Toggle dark or light mode"
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-md border shadow-2xs transition-colors",
                  isDark
                    ? "border-zinc-700 bg-zinc-900 text-indigo-400 hover:bg-zinc-800"
                    : "border-zinc-200 bg-white text-amber-500 hover:bg-zinc-50"
                )}
              >
                {isDark ? (
                  <Moon className="h-4 w-4" />
                ) : (
                  <Sun className="h-4 w-4" />
                )}
              </button>
            ) : (
              <button
                type="button"
                role="switch"
                aria-checked={isDark}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleDark?.();
                }}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border p-1 transition-colors",
                  isDark
                    ? "border-zinc-700 bg-zinc-900"
                    : "border-zinc-200 bg-zinc-100"
                )}
              >
                <span
                  className={cn(
                    "flex h-6 w-6 items-center justify-center rounded-full transition-all",
                    !isDark
                      ? "bg-white text-amber-500 shadow-xs"
                      : "text-zinc-500"
                  )}
                >
                  <Sun className="h-3.5 w-3.5" />
                </span>
                <span
                  className={cn(
                    "flex h-6 w-6 items-center justify-center rounded-full transition-all",
                    isDark
                      ? "bg-[#5B5CE6] text-white shadow-xs"
                      : "text-zinc-400"
                  )}
                >
                  <Moon className="h-3.5 w-3.5" />
                </span>
              </button>
            )}
          </div>
        );
      }

      case "custom-code": {
        const html =
          section.customHtml ||
          `<div style="padding: 16px; border: 1px solid #e4e4e7; border-radius: 12px; text-align: center; font-family: system-ui, sans-serif;">
  <strong style="font-size: 14px;">Custom Developer Block</strong>
  <p style="font-size: 12px; color: #71717a; margin-top: 4px;">Write your own HTML &amp; inline styles in the Content tab.</p>
</div>`;
        return (
          <iframe
            sandbox="allow-scripts allow-popups"
            srcDoc={html}
            title={section.title || "Custom Code Block"}
            className="min-h-[96px] w-full rounded-xl border-0"
          />
        );
      }

      case "features": {
        const items =
          Array.isArray(section.featureItems) && section.featureItems.length > 0
            ? section.featureItems
            : [
                {
                  id: "f1",
                  icon: "Sparkles",
                  title: "Clean Architecture",
                  desc: "Modular, maintainable code crafted for speed and reliability.",
                },
                {
                  id: "f2",
                  icon: "Zap",
                  title: "Fast Performance",
                  desc: "Optimized assets, edge caching, and instant interactions.",
                },
                {
                  id: "f3",
                  icon: "Layers",
                  title: "Modern Stack",
                  desc: "Shipped with Next.js, TypeScript, and scalable cloud APIs.",
                },
              ];
        return (
          <div className={cn("flex flex-col gap-5", alignClass)}>
            <div className={cn("flex max-w-xl flex-col gap-1.5", alignClass)}>
              {(section.eyebrow || editable) && (
                <EditableText
                  as="span"
                  value={section.eyebrow}
                  placeholder="FEATURES"
                  editable={editable}
                  onSave={(val) => onUpdate?.({ eyebrow: val })}
                  className="text-[11px] font-semibold uppercase tracking-wider text-[#5B5CE6]"
                />
              )}
              <EditableText
                as="h2"
                value={section.title}
                placeholder="What I Build"
                editable={editable}
                onSave={(val) => onUpdate?.({ title: val })}
                className="text-2xl font-bold tracking-tight"
              />
              {(section.subtitle || editable) && (
                <EditableText
                  as="p"
                  value={section.subtitle}
                  placeholder="Supporting subtitle..."
                  editable={editable}
                  onSave={(val) => onUpdate?.({ subtitle: val })}
                  className="text-sm text-zinc-500"
                />
              )}
            </div>
            <div className={cn("grid w-full gap-3.5 text-left", colClass)}>
              {items.map((feat, idx) => (
                <div
                  key={feat.id || idx}
                  className={cn(
                    "flex flex-col gap-2 rounded-xl border p-4 shadow-2xs",
                    cardSurface
                  )}
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#5B5CE6]/10 text-[#5B5CE6]">
                    <DynamicLucideIcon
                      name={feat.icon || "Sparkles"}
                      className="h-4 w-4"
                    />
                  </div>
                  <h3 className="text-sm font-semibold">{feat.title}</h3>
                  <p className="text-xs leading-relaxed text-zinc-500">
                    {feat.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        );
      }

      case "heading": {
        const HeadingTag =
          section.headingTag === "h1" || section.headingTag === "h3"
            ? section.headingTag
            : "h2";
        const sizeMap = {
          sm: "text-lg font-semibold",
          md: "text-xl font-bold",
          lg: "text-2xl font-bold",
          xl: "text-3xl font-bold",
          "2xl": "text-4xl font-extrabold",
        };
        const sizeCls = sizeMap[section.headingSize || "lg"] || sizeMap.lg;
        return (
          <div className={cn("flex flex-col gap-1", alignClass)}>
            {section.eyebrow && (
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5B5CE6]">
                {section.eyebrow}
              </span>
            )}
            <EditableText
              as={HeadingTag}
              value={section.title}
              placeholder="Section Heading"
              editable={editable}
              onSave={(val) => onUpdate?.({ title: val })}
              className={cn("tracking-tight", sizeCls)}
            />
            {(section.subtitle || (editable && section.showSubtitle !== false)) &&
              section.showSubtitle !== false && (
                <EditableText
                  as="p"
                  value={section.subtitle}
                  placeholder="Add a subtitle..."
                  editable={editable}
                  onSave={(val) => onUpdate?.({ subtitle: val })}
                  className="text-sm text-zinc-500"
                />
              )}
          </div>
        );
      }

      case "text": {
        const textSizeMap = {
          xs: "text-xs",
          sm: "text-sm",
          base: "text-base",
          lg: "text-lg",
        };
        const tSize = textSizeMap[section.fontSize || "sm"] || "text-sm";
        return (
          <EditableText
            as="p"
            value={section.subtitle}
            placeholder="Click here to write your paragraph text..."
            editable={editable}
            onSave={(val) => onUpdate?.({ subtitle: val })}
            className={cn(
              "block leading-relaxed whitespace-pre-line",
              tSize,
              isDark ? "text-zinc-300" : "text-zinc-600",
              section.align === "center" && "text-center",
              section.align === "right" && "text-right"
            )}
          />
        );
      }

      case "button": {
        const iconName =
          section.buttonIcon !== undefined ? section.buttonIcon : "ArrowRight";
        const iconPos = section.iconPosition || "right";
        const variant = section.buttonVariant || "solid";
        const size = section.buttonSize || "md";
        const sizeCls =
          size === "sm"
            ? "px-3 py-1.5 text-[11px]"
            : size === "lg"
              ? "px-6 py-3 text-sm"
              : "px-4 py-2 text-xs";

        const variantCls =
          variant === "outline"
            ? isDark
              ? "border border-zinc-700 bg-transparent text-zinc-100 hover:bg-zinc-800 rounded-md"
              : "border border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-50 rounded-md"
            : variant === "soft"
              ? "bg-[#5B5CE6]/15 text-[#5B5CE6] hover:bg-[#5B5CE6]/25 rounded-md"
              : variant === "dark"
                ? "bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 rounded-md"
                : variant === "pill"
                  ? "bg-[#5B5CE6] text-white hover:bg-[#4D4ED6] rounded-full shadow-xs"
                  : "bg-[#5B5CE6] text-white hover:bg-[#4D4ED6] rounded-md shadow-xs";

        const rawHref = (section.href || "").trim();
        const resolvedHref = rawHref
          ? rawHref.startsWith("http") ||
            rawHref.startsWith("/") ||
            rawHref.startsWith("#") ||
            rawHref.startsWith("mailto:")
            ? rawHref
            : `https://${rawHref}`
          : "#";

        return (
          <div className={cn("flex flex-col", alignClass)}>
            <a
              href={editable ? undefined : resolvedHref}
              target={
                !editable && section.openNewTab !== false && rawHref
                  ? "_blank"
                  : undefined
              }
              rel={
                !editable && section.openNewTab !== false && rawHref
                  ? "noopener noreferrer"
                  : undefined
              }
              onClick={editable ? (e) => e.preventDefault() : undefined}
              style={
                section.buttonBgColor
                  ? { backgroundColor: section.buttonBgColor, color: "#ffffff" }
                  : undefined
              }
              className={cn(
                "inline-flex items-center justify-center gap-2 font-semibold transition-colors",
                sizeCls,
                variantCls,
                section.fullWidth && "w-full"
              )}
            >
              {iconPos === "left" && iconName !== "none" && (
                <DynamicLucideIcon name={iconName} className="h-3.5 w-3.5" />
              )}
              <EditableText
                as="span"
                value={section.title}
                placeholder="Get Started"
                editable={editable}
                onSave={(val) => onUpdate?.({ title: val })}
              />
              {iconPos !== "left" && iconName !== "none" && (
                <DynamicLucideIcon name={iconName} className="h-3.5 w-3.5" />
              )}
            </a>
          </div>
        );
      }

      case "image": {
        const src = (section.imageUrl || "").trim();
        const radiusMap = {
          none: "rounded-none",
          md: "rounded-md",
          xl: "rounded-xl",
          full: "rounded-full",
        };
        const radCls = radiusMap[section.imageRadius || "xl"] || "rounded-xl";
        const aspectMap = {
          auto: "",
          "16:9": "aspect-video",
          "4:3": "aspect-4/3",
          "1:1": "aspect-square",
          "3:2": "aspect-3/2",
        };
        const aspectCls = aspectMap[section.aspectRatio || "auto"] || "";
        const fitCls =
          section.objectFit === "contain" ? "object-contain" : "object-cover";

        if (!src) {
          if (!editable) return null;
          return (
            <div
              className={cn(
                "flex h-44 flex-col items-center justify-center gap-2 rounded-xl border border-dashed p-4 text-center",
                isDark
                  ? "border-zinc-700 bg-zinc-900/50 text-zinc-400"
                  : "border-zinc-300 bg-zinc-50 text-zinc-500"
              )}
            >
              <ImageIcon className="h-6 w-6" />
              <span className="text-xs font-medium">
                {section.title || "Featured Image"}
              </span>
              <span className="text-[11px] text-zinc-400">
                Upload an image or paste an image URL in the Content tab
              </span>
            </div>
          );
        }

        const imgNode = (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={section.alt || section.title || "Portfolio image"}
            style={
              section.imageHeight
                ? { height: `${section.imageHeight}px` }
                : undefined
            }
            className={cn("w-full", radCls, aspectCls, fitCls)}
          />
        );

        return (
          <figure className={cn("flex flex-col gap-1.5", alignClass)}>
            {section.href && !editable ? (
              <a
                href={
                  section.href.startsWith("http") || section.href.startsWith("/")
                    ? section.href
                    : `https://${section.href}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full overflow-hidden"
              >
                {imgNode}
              </a>
            ) : (
              imgNode
            )}
            {section.caption && (
              <figcaption className="text-xs text-zinc-500">
                {section.caption}
              </figcaption>
            )}
          </figure>
        );
      }

      case "video": {
        const parsed = parseMediaUrl(section.videoUrl, {
          autoplay: Boolean(section.autoplay),
          loop: Boolean(section.loop),
          muted: Boolean(section.muted),
        });
        const ratioMap = {
          "16:9": "aspect-video w-full",
          "4:3": "aspect-4/3 w-full",
          "1:1": "aspect-square w-full max-w-[480px] mx-auto",
          "9:16": "aspect-9/16 w-full max-w-[320px] mx-auto",
        };
        const ratioCls = ratioMap[section.aspectRatio || "16:9"] || ratioMap["16:9"];

        if (parsed.kind === "empty") {
          if (!editable) return null;
          return (
            <div className="flex h-48 flex-col items-center justify-center gap-2 rounded-xl bg-zinc-900 px-4 text-center text-white">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15">
                <Play className="ml-0.5 h-5 w-5 fill-white" />
              </div>
              <span className="text-xs font-medium text-zinc-200">
                {section.title || "Video / Media Embed"}
              </span>
              <span className="text-[11px] text-zinc-400">
                Paste a YouTube, Vimeo, Loom, MP4, or MP3 URL in the Content tab
              </span>
            </div>
          );
        }

        // Seamless support if an MP3 / Spotify / SoundCloud audio link is pasted into Video
        if (parsed.kind === "audio") {
          return (
            <div className={cn("flex flex-col gap-2.5 rounded-xl border p-4", cardSurface)}>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#5B5CE6]/15 text-[#5B5CE6]">
                  <Music className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold">
                    {section.title || "Audio Track"}
                  </div>
                  {section.caption && (
                    <div className="truncate text-xs text-zinc-500">
                      {section.caption}
                    </div>
                  )}
                </div>
              </div>
              <audio
                controls
                preload="metadata"
                src={parsed.src}
                loop={Boolean(section.loop)}
                className="h-9 w-full"
              />
            </div>
          );
        }

        if (parsed.kind === "audio-iframe") {
          return (
            <div className="w-full overflow-hidden rounded-xl">
              <iframe
                src={parsed.src}
                title={section.title || "Audio Embed"}
                height={parsed.provider === "spotify" ? 152 : 166}
                className="w-full border-0"
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                loading="lazy"
              />
            </div>
          );
        }

        if (parsed.kind === "iframe") {
          return (
            <div className="flex flex-col gap-1.5">
              <div
                className={cn(
                  "relative overflow-hidden rounded-xl bg-zinc-950",
                  ratioCls
                )}
              >
                <iframe
                  src={parsed.src}
                  title={section.title || "Embedded Video"}
                  className={cn(
                    "h-full w-full border-0",
                    editable && "pointer-events-auto"
                  )}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  loading="lazy"
                />
              </div>
              {section.caption && (
                <p className="text-xs text-zinc-500">{section.caption}</p>
              )}
            </div>
          );
        }

        return (
          <div className="flex flex-col gap-1.5">
            <div
              className={cn(
                "overflow-hidden rounded-xl bg-zinc-950",
                ratioCls
              )}
            >
              <video
                src={parsed.src}
                poster={section.posterUrl || undefined}
                controls={section.controls !== false}
                autoPlay={Boolean(section.autoplay)}
                muted={Boolean(section.autoplay || section.muted)}
                loop={Boolean(section.loop)}
                playsInline
                className="h-full w-full object-cover"
              />
            </div>
            {section.caption && (
              <p className="text-xs text-zinc-500">{section.caption}</p>
            )}
          </div>
        );
      }

      case "audio": {
        const rawAudio = (section.audioUrl || section.videoUrl || "").trim();
        const parsed = parseMediaUrl(rawAudio, {
          loop: Boolean(section.loop),
        });

        if (parsed.kind === "audio-iframe") {
          return (
            <div className="w-full overflow-hidden rounded-xl">
              <iframe
                src={parsed.src}
                title={section.title || "Audio Player"}
                height={parsed.provider === "spotify" ? 152 : 166}
                className="w-full border-0"
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                loading="lazy"
              />
            </div>
          );
        }

        return (
          <div
            className={cn(
              "flex flex-col gap-3 rounded-xl border p-4 shadow-2xs",
              cardSurface
            )}
          >
            <div className="flex items-center gap-3">
              {section.coverUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={section.coverUrl}
                  alt={section.title || "Track cover"}
                  className="h-12 w-12 shrink-0 rounded-lg object-cover"
                />
              ) : (
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#5B5CE6]/15 text-[#5B5CE6]">
                  <Music className="h-5 w-5" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <EditableText
                  as="h4"
                  value={section.title}
                  placeholder="Audio Track / Podcast Episode"
                  editable={editable}
                  onSave={(val) => onUpdate?.({ title: val })}
                  className="truncate text-sm font-semibold"
                />
                {(section.subtitle || editable) && (
                  <EditableText
                    as="p"
                    value={section.subtitle}
                    placeholder="Artist, show notes, or episode subtitle"
                    editable={editable}
                    onSave={(val) => onUpdate?.({ subtitle: val })}
                    className="truncate text-xs text-zinc-500"
                  />
                )}
              </div>
            </div>

            {rawAudio ? (
              <audio
                controls
                preload="metadata"
                src={rawAudio}
                loop={Boolean(section.loop)}
                className="h-9 w-full"
              />
            ) : (
              editable && (
                <div className="rounded-lg border border-dashed border-zinc-300 px-3 py-2 text-center text-[11px] text-zinc-400 dark:border-zinc-700">
                  Paste an MP3 / WAV / Spotify / SoundCloud link or upload audio in the Content tab
                </div>
              )
            )}
          </div>
        );
      }

      case "embed": {
        const rawEmbed = (section.embedUrl || "").trim();
        const height = Number(section.embedHeight) || 360;
        if (!rawEmbed) {
          if (!editable) return null;
          return (
            <div
              className={cn(
                "flex h-40 flex-col items-center justify-center gap-2 rounded-xl border border-dashed p-4 text-center",
                isDark
                  ? "border-zinc-700 bg-zinc-900/50 text-zinc-400"
                  : "border-zinc-300 bg-zinc-50 text-zinc-500"
              )}
            >
              <Globe className="h-5 w-5" />
              <span className="text-xs font-medium">
                {section.title || "External Embed (Calendly, Figma, Gumroad, Typeform)"}
              </span>
              <span className="text-[11px] text-zinc-400">
                Paste any HTTPS embed URL in the Content tab
              </span>
            </div>
          );
        }
        const normalized = rawEmbed.startsWith("http")
          ? rawEmbed
          : `https://${rawEmbed}`;
        return (
          <div className="w-full overflow-hidden rounded-xl border border-zinc-200/80 dark:border-zinc-800">
            <iframe
              src={normalized}
              title={section.title || "Embedded Content"}
              style={{ height: `${height}px` }}
              className="w-full border-0"
              loading="lazy"
              allowFullScreen
            />
          </div>
        );
      }

      case "divider": {
        const borderStyle = section.dividerStyle || "solid";
        const thickness = Number(section.dividerThickness) || 1;
        if (section.dividerLabel) {
          return (
            <div className="flex items-center gap-3">
              <div
                style={{ borderTopWidth: `${thickness}px`, borderTopStyle: borderStyle }}
                className={cn(
                  "flex-1",
                  isDark ? "border-zinc-800" : "border-zinc-200"
                )}
              />
              <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                {section.dividerLabel}
              </span>
              <div
                style={{ borderTopWidth: `${thickness}px`, borderTopStyle: borderStyle }}
                className={cn(
                  "flex-1",
                  isDark ? "border-zinc-800" : "border-zinc-200"
                )}
              />
            </div>
          );
        }
        return (
          <hr
            style={{ borderTopWidth: `${thickness}px`, borderTopStyle: borderStyle }}
            className={cn(
              "border-0 border-t",
              isDark ? "border-zinc-800" : "border-zinc-200"
            )}
          />
        );
      }

      case "spacer": {
        const h = Number(section.spacerHeight) || 32;
        return (
          <div
            style={{ height: `${h}px` }}
            className={cn(
              "w-full",
              editable &&
                "flex items-center justify-center rounded-lg border border-dashed border-zinc-200/70 text-[10px] text-zinc-400 dark:border-zinc-800"
            )}
          >
            {editable && <span>Spacer · {h}px</span>}
          </div>
        );
      }

      case "icon": {
        const sizeMap = {
          sm: { box: "h-8 w-8", icon: "h-4 w-4" },
          md: { box: "h-10 w-10", icon: "h-5 w-5" },
          lg: { box: "h-14 w-14", icon: "h-7 w-7" },
          xl: { box: "h-18 w-18", icon: "h-9 w-9" },
        };
        const sz = sizeMap[section.iconSize || "md"] || sizeMap.md;
        const shape = section.iconShape || "rounded";
        const accent = section.iconColor || "#5B5CE6";
        const shapeCls =
          shape === "circle"
            ? "rounded-full"
            : shape === "outline"
              ? "rounded-xl border border-zinc-200 dark:border-zinc-700 bg-transparent"
              : shape === "plain"
                ? "bg-transparent"
                : "rounded-xl";

        return (
          <div className={cn("flex flex-col gap-1.5", alignClass)}>
            <div
              style={{
                color: accent,
                backgroundColor:
                  shape === "outline" || shape === "plain"
                    ? undefined
                    : `${accent}1A`,
              }}
              className={cn("flex items-center justify-center", sz.box, shapeCls)}
            >
              <DynamicLucideIcon
                name={
                  section.buttonIcon && section.buttonIcon !== "none"
                    ? section.buttonIcon
                    : "Sparkles"
                }
                className={sz.icon}
              />
            </div>
            {section.showLabel && section.title && (
              <span className="text-xs font-medium">{section.title}</span>
            )}
          </div>
        );
      }

      case "list": {
        const items =
          Array.isArray(section.listItems) && section.listItems.length > 0
            ? section.listItems
            : [
                { id: "l1", text: "Foundations of Product Building" },
                { id: "l2", text: "Designing Clean User Interfaces" },
                { id: "l3", text: "Shipping & Measuring Analytics" },
              ];
        const listStyle = section.listStyle || "checklist";
        return (
          <div className={cn("rounded-xl border p-4 shadow-2xs", cardSurface)}>
            {(section.title || editable) && section.showTitle !== false && (
              <EditableText
                as="h3"
                value={section.title}
                placeholder="Highlights"
                editable={editable}
                onSave={(val) => onUpdate?.({ title: val })}
                className="mb-3 block text-sm font-semibold"
              />
            )}
            <ul className="flex flex-col gap-2 text-xs">
              {items.map((row, idx) => {
                const text = typeof row === "string" ? row : row.text;
                return (
                  <li
                    key={row.id || idx}
                    className={cn(
                      "flex items-center justify-between gap-2 rounded-md border px-3 py-2",
                      isDark
                        ? "border-zinc-800 text-zinc-200"
                        : "border-zinc-200/70 text-zinc-700"
                    )}
                  >
                    <span className="flex items-center gap-2">
                      {listStyle === "numbered" && (
                        <span className="font-mono text-[11px] font-semibold text-[#5B5CE6]">
                          {idx + 1}.
                        </span>
                      )}
                      {listStyle === "bullets" && (
                        <span className="h-1.5 w-1.5 rounded-full bg-[#5B5CE6]" />
                      )}
                      <span>{text}</span>
                    </span>
                    {listStyle === "checklist" && (
                      <Check className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        );
      }

      case "counter": {
        const metrics =
          Array.isArray(section.metrics) && section.metrics.length > 0
            ? section.metrics
            : [
                { id: "m1", value: "2,886", label: "Total Visits" },
                { id: "m2", value: "12+", label: "Projects Shipped" },
                { id: "m3", value: "480", label: "GitHub Stars" },
              ];
        return (
          <div className={cn("grid gap-3", colClass)}>
            {metrics.map((c, idx) => (
              <div
                key={c.id || idx}
                className={cn("rounded-xl border p-4 text-center", cardSurface)}
              >
                <div className="text-2xl font-bold tabular-nums">{c.value}</div>
                <div className="mt-0.5 text-xs text-zinc-500">{c.label}</div>
              </div>
            ))}
          </div>
        );
      }

      case "tabs": {
        const tabs =
          Array.isArray(section.tabItems) && section.tabItems.length > 0
            ? section.tabItems
            : [
                {
                  id: "t1",
                  label: "Overview",
                  content: "Overview of recent indie products and launches.",
                },
                {
                  id: "t2",
                  label: "Stack",
                  content: "Built with Next.js, Tailwind CSS, and shadcn/ui.",
                },
                {
                  id: "t3",
                  label: "Metrics",
                  content: "Growing organic reach across developer communities.",
                },
              ];
        const safeIdx = Math.min(activeTab, tabs.length - 1);
        return (
          <div className={cn("rounded-xl border p-4 shadow-2xs", cardSurface)}>
            <div
              className={cn(
                "mb-3 flex flex-wrap gap-1 border-b pb-2",
                isDark ? "border-zinc-800" : "border-zinc-200"
              )}
            >
              {tabs.map((t, i) => (
                <button
                  key={t.id || i}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveTab(i);
                  }}
                  className={cn(
                    "rounded-md px-3 py-1 text-xs font-medium transition-colors",
                    safeIdx === i
                      ? "bg-[#5B5CE6] text-white"
                      : isDark
                        ? "text-zinc-400 hover:text-zinc-100"
                        : "text-zinc-500 hover:text-zinc-900"
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <p
              className={cn(
                "text-xs leading-relaxed whitespace-pre-line",
                isDark ? "text-zinc-300" : "text-zinc-600"
              )}
            >
              {tabs[safeIdx]?.content}
            </p>
          </div>
        );
      }

      case "accordion": {
        const faqs =
          Array.isArray(section.faqItems) && section.faqItems.length > 0
            ? section.faqItems
            : [
                {
                  id: "q1",
                  question: "What services or products do you build?",
                  answer:
                    "Full-stack web apps, SaaS MVPs, and developer tools with fast turnaround.",
                },
                {
                  id: "q2",
                  question: "Are you available for consulting or freelance?",
                  answer:
                    "Yes — reach out via social links or email to discuss your project.",
                },
              ];
        return (
          <div className={cn("rounded-xl border p-4 shadow-2xs", cardSurface)}>
            {(section.title || editable) && section.showTitle !== false && (
              <EditableText
                as="h3"
                value={section.title}
                placeholder="FAQ"
                editable={editable}
                onSave={(val) => onUpdate?.({ title: val })}
                className="mb-3 block text-sm font-semibold"
              />
            )}
            <div className="flex flex-col gap-2">
              {faqs.map((item, idx) => (
                <button
                  key={item.id || idx}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpenAcc(openAcc === idx ? -1 : idx);
                  }}
                  className={cn(
                    "flex flex-col rounded-md border px-3 py-2.5 text-left text-xs",
                    isDark ? "border-zinc-800" : "border-zinc-200/80"
                  )}
                >
                  <div className="flex items-center justify-between gap-2 font-medium">
                    <span>{item.question}</span>
                    <ChevronDown
                      className={cn(
                        "h-3.5 w-3.5 shrink-0 transition-transform",
                        openAcc === idx && "rotate-180"
                      )}
                    />
                  </div>
                  {openAcc === idx && (
                    <span className="mt-1.5 leading-relaxed text-zinc-500">
                      {item.answer}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        );
      }

      case "callout": {
        const rawHref = (section.href || "").trim();
        const resolvedHref = rawHref
          ? rawHref.startsWith("http") ||
            rawHref.startsWith("/") ||
            rawHref.startsWith("mailto:")
            ? rawHref
            : `https://${rawHref}`
          : "#";
        return (
          <div
            className={cn(
              "flex flex-col justify-between gap-4 rounded-xl border p-5 sm:flex-row sm:items-center",
              cardSurface
            )}
          >
            <div className="flex flex-col gap-1">
              <EditableText
                as="h3"
                value={section.title}
                placeholder="Let's build something great together"
                editable={editable}
                onSave={(val) => onUpdate?.({ title: val })}
                className="text-base font-bold tracking-tight"
              />
              <EditableText
                as="p"
                value={section.subtitle}
                placeholder="Available for product engineering, MVPs, and advisory."
                editable={editable}
                onSave={(val) => onUpdate?.({ subtitle: val })}
                className="text-xs text-zinc-500"
              />
            </div>
            {(section.buttonText || editable) && (
              <a
                href={editable ? undefined : resolvedHref}
                target={!editable && rawHref ? "_blank" : undefined}
                rel={!editable && rawHref ? "noopener noreferrer" : undefined}
                onClick={editable ? (e) => e.preventDefault() : undefined}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md bg-[#5B5CE6] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#4D4ED6]"
              >
                <EditableText
                  as="span"
                  value={section.buttonText || "Book a Call"}
                  editable={editable}
                  onSave={(val) => onUpdate?.({ buttonText: val })}
                />
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        );
      }

      case "testimonial": {
        return (
          <div
            className={cn(
              "flex flex-col gap-3 rounded-xl border p-5 shadow-2xs",
              cardSurface
            )}
          >
            <div className="flex items-center justify-between">
              <Quote className="h-5 w-5 text-[#5B5CE6]/60" />
              {section.showStars !== false && (
                <div className="flex items-center gap-0.5 text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
              )}
            </div>
            <EditableText
              as="blockquote"
              value={section.subtitle}
              placeholder="“One of the sharpest engineers we've worked with — shipped our V1 ahead of schedule.”"
              editable={editable}
              onSave={(val) => onUpdate?.({ subtitle: val })}
              className={cn(
                "text-sm leading-relaxed italic",
                isDark ? "text-zinc-200" : "text-zinc-700"
              )}
            />
            <div className="flex items-center gap-2.5 pt-1">
              {section.authorAvatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={section.authorAvatar}
                  alt={section.title || "Author"}
                  className="h-8 w-8 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#5B5CE6]/15 text-xs font-bold text-[#5B5CE6]">
                  {(section.title || "AC").slice(0, 2).toUpperCase()}
                </div>
              )}
              <div>
                <EditableText
                  as="div"
                  value={section.title}
                  placeholder="Alex Chen"
                  editable={editable}
                  onSave={(val) => onUpdate?.({ title: val })}
                  className="text-xs font-semibold"
                />
                <EditableText
                  as="div"
                  value={section.authorRole}
                  placeholder="Founder, Acme Labs"
                  editable={editable}
                  onSave={(val) => onUpdate?.({ authorRole: val })}
                  className="text-[11px] text-zinc-500"
                />
              </div>
            </div>
          </div>
        );
      }

      case "socials": {
        const realSocials = Array.isArray(profile?.socialLinks)
          ? profile.socialLinks
          : [];
        const list = realSocials.length > 0 ? realSocials : FALLBACK_SOCIALS;
        const iconOnly = section.socialStyle === "icons";

        return (
          <div className={cn("flex flex-col gap-2", alignClass)}>
            <div className="flex flex-wrap gap-2">
              {list.map((item, idx) => {
                const key = (item.platform || "").toLowerCase();
                const IconComp = SOCIAL_ICON_MAP[key] || Globe;
                return (
                  <a
                    key={item._id || `${item.platform}-${idx}`}
                    href={editable ? undefined : item.url || "#"}
                    target={!editable && item.url ? "_blank" : undefined}
                    rel={!editable && item.url ? "noopener noreferrer" : undefined}
                    onClick={(e) => {
                      if (editable) {
                        e.preventDefault();
                        return;
                      }
                      onTrackClick?.(null, item.platform);
                    }}
                    title={item.platform}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-md border text-xs font-medium transition-colors hover:border-[#5B5CE6]/50",
                      iconOnly ? "h-9 w-9 justify-center" : "px-3 py-1.5",
                      cardSurface
                    )}
                  >
                    <IconComp className="h-3.5 w-3.5" />
                    {!iconOnly && <span>{item.platform}</span>}
                  </a>
                );
              })}
            </div>
          </div>
        );
      }

      case "projects": {
        const realProjects = Array.isArray(projects) ? projects : [];
        const items = realProjects.length > 0 ? realProjects : FALLBACK_PROJECTS;
        return (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <EditableText
                as="h2"
                value={section.title}
                placeholder="Projects"
                editable={editable}
                onSave={(val) => onUpdate?.({ title: val })}
                className="text-xs font-semibold uppercase tracking-wider text-zinc-400"
              />
              {editable && realProjects.length === 0 && (
                <span className="text-[10px] text-zinc-400">
                  Preview data · Manage in Projects
                </span>
              )}
            </div>
            <div className={cn("grid gap-3", colClass)}>
              {items.map((proj, idx) => {
                const pId = String(proj._id || proj.id || idx);
                const desc = proj.description || proj.tagline || proj.desc || "";
                const hasUrl = Boolean(proj.url && String(proj.url).trim());
                const href = hasUrl
                  ? proj.url.startsWith("http")
                    ? proj.url
                    : `https://${proj.url}`
                  : null;
                const iconSrc = proj.logoUrl || (href ? getFaviconUrl(href) : "");
                const isUpvoted = Boolean(upvotedIds?.has(pId));
                return (
                  <div
                    key={pId}
                    onClick={() => {
                      if (editable || !hasUrl || !href) return;
                      if (proj._id || proj.id) onTrackClick?.(pId, null);
                      window.open(href, "_blank", "noopener,noreferrer");
                    }}
                    className={cn(
                      "flex flex-col justify-between gap-2.5 rounded-xl border p-4 shadow-2xs transition-all",
                      !editable && hasUrl
                        ? "cursor-pointer hover:border-[#5B5CE6]/40 hover:shadow-md"
                        : "cursor-default",
                      cardSurface
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {iconSrc && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={iconSrc}
                            alt={proj.title}
                            className="h-7 w-7 shrink-0 rounded-md border border-zinc-200/60 object-cover dark:border-zinc-800"
                          />
                        )}
                        <h3 className="truncate text-sm font-semibold">
                          {proj.title}
                        </h3>
                      </div>
                      {proj.status ? (
                        <span className="shrink-0 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                          {proj.status}
                        </span>
                      ) : (
                        section.showStats !== false && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              if (!editable) onToggleUpvote?.(pId);
                            }}
                            className={cn(
                              "inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-xs font-medium transition-colors",
                              isUpvoted
                                ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-500"
                                : "border-zinc-200/80 text-zinc-400 hover:text-zinc-700 dark:border-zinc-800 dark:hover:text-zinc-200"
                            )}
                          >
                            <ThumbsUp
                              className={cn(
                                "h-3 w-3",
                                isUpvoted && "fill-current"
                              )}
                            />
                            <span className="tabular-nums">
                              {formatCompactCount(proj.upvotes || 0)}
                            </span>
                          </button>
                        )
                      )}
                    </div>
                    {desc && (
                      <p className="line-clamp-2 text-xs text-zinc-500">
                        {desc}
                      </p>
                    )}
                    <div className="flex items-center justify-between text-[11px] text-zinc-400">
                      {section.showStats !== false && hasUrl ? (
                        <span className="font-mono">
                          {formatCompactCount(proj.clicks ?? proj.visits ?? 0)} visits
                        </span>
                      ) : (
                        <span />
                      )}
                      {hasUrl && <ExternalLink className="h-3 w-3 opacity-60" />}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      }

      case "skills": {
        const realSkills = Array.isArray(profile?.skills) ? profile.skills : [];
        const skillNames = realSkills.length > 0 ? realSkills : FALLBACK_SKILLS;
        return (
          <div className="flex flex-col gap-2.5">
            <EditableText
              as="h2"
              value={section.title}
              placeholder="Skills"
              editable={editable}
              onSave={(val) => onUpdate?.({ title: val })}
              className="text-xs font-semibold uppercase tracking-wider text-zinc-400"
            />
            <div className="flex flex-wrap gap-1.5">
              {skillNames.map((name) => {
                const match = SKILL_ICON_MAP[String(name).toLowerCase()];
                const IconComp = match?.Icon || Code2;
                const color = match?.color || "currentColor";
                return (
                  <span
                    key={name}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium",
                      cardSurface
                    )}
                  >
                    <IconComp className="h-3.5 w-3.5" style={{ color }} />
                    <span>{name}</span>
                  </span>
                );
              })}
            </div>
          </div>
        );
      }

      case "experience": {
        const realExp = Array.isArray(profile?.cvData?.experience)
          ? profile.cvData.experience
          : [];
        const items = realExp.length > 0 ? realExp : FALLBACK_EXPERIENCE;
        return (
          <div
            className={cn(
              "flex flex-col gap-3 rounded-xl border p-4",
              cardSurface
            )}
          >
            <EditableText
              as="h2"
              value={section.title}
              placeholder="Experience"
              editable={editable}
              onSave={(val) => onUpdate?.({ title: val })}
              className="text-xs font-semibold uppercase tracking-wider text-zinc-400"
            />
            <div className="flex flex-col gap-3">
              {items.map((exp, idx) => {
                const iconSrc = exp.imageUrl || getFaviconUrl(exp.companyUrl);
                return (
                  <div
                    key={exp.id || `${exp.company}-${idx}`}
                    className="flex flex-col justify-between gap-1 text-xs sm:flex-row sm:items-start"
                  >
                    <div className="flex items-start gap-2.5">
                      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-md border border-zinc-200/70 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
                        {iconSrc ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={iconSrc}
                            alt={exp.company}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Building2 className="h-3.5 w-3.5 text-zinc-400" />
                        )}
                      </div>
                      <div>
                        <div>
                          <span className="font-semibold">{exp.role}</span>{" "}
                          <span className="text-zinc-400">· {exp.company}</span>
                        </div>
                        {exp.summary && (
                          <p className="mt-0.5 text-[11px] text-zinc-500">
                            {exp.summary}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] text-zinc-400">
                      {exp.period}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        );
      }

      case "github":
        if (!editable && profile?.preferences?.showGithub === false) {
          return null;
        }
        return (
          <div className="flex flex-col gap-2.5">
            <EditableText
              as="h2"
              value={section.title}
              placeholder="GitHub"
              editable={editable}
              onSave={(val) => onUpdate?.({ title: val })}
              className="text-xs font-semibold uppercase tracking-wider text-zinc-400"
            />
            <GithubCard
              darkMode={isDark}
              username={section.githubUsername || ""}
              profile={editable ? null : profile}
            />
          </div>
        );

      case "newsletter":
        return (
          <div className="flex flex-col gap-2">
            {section.title && section.title !== "Newsletter" && (
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                {section.title}
              </h3>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const cleanMail = email.trim();
                if (!cleanMail) return;
                if (!editable && rawUsername) {
                  fetch(
                    `/api/public/${encodeURIComponent(rawUsername.toLowerCase())}`,
                    {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        action: "subscribe",
                        email: cleanMail,
                      }),
                    }
                  ).catch(() => {});
                }
                if (section.contactEmail && !editable) {
                  window.location.href = `mailto:${section.contactEmail}?subject=${encodeURIComponent("Portfolio Inquiry")}&body=${encodeURIComponent(`From: ${cleanMail}`)}`;
                }
                setSubscribed(true);
                setEmail("");
                setTimeout(() => setSubscribed(false), 2500);
              }}
              className={cn(
                "flex items-center rounded-xl border p-1.5 pl-3.5 shadow-2xs",
                cardSurface
              )}
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={
                  section.placeholder || "Enter your email to stay in touch..."
                }
                className="min-w-0 flex-1 bg-transparent text-xs focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                className="flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-md bg-[#5B5CE6] px-3 text-xs font-medium text-white hover:bg-[#4D4ED6]"
              >
                {subscribed ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Sent</span>
                  </>
                ) : (
                  <>
                    {section.buttonText && <span>{section.buttonText}</span>}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            </form>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div
      style={wrapperStyle}
      className={cn(
        "rounded-xl transition-all",
        contentWidthClass,
        blockStyleClass
      )}
    >
      {renderInner()}
    </div>
  );
}

function getResponsiveVisibilityClasses(section) {
  const d = section.visibleDesktop !== false;
  const t = section.visibleTablet !== false;
  const m = section.visibleMobile !== false;
  if (d && t && m) return "";
  if (!d && !t && !m) return "hidden";
  return cn(
    m ? "block" : "hidden",
    t ? "md:block" : "md:hidden",
    d ? "lg:block" : "lg:hidden"
  );
}

function sanitizeCssBgUrl(rawUrl) {
  const str = String(rawUrl || "").trim();
  if (!str) return "";
  if (!/^https?:\/\//i.test(str) && !str.startsWith("/")) return "";
  if (str.startsWith("//")) return "";
  return encodeURI(str).replace(/'/g, "%27").replace(/\)/g, "%29");
}

export function CustomProfileTheme({
  displayName,
  rawUsername,
  profile = null,
  projects = null,
  onTrackClick = null,
  onToggleUpvote = null,
  upvotedIds = null,
  isOwnerPreview = false,
}) {
  const localBuilderState = useSyncExternalStore(
    subscribeBuilder,
    getBuilderSnapshot,
    () => DEFAULT_BUILDER_STATE
  );
  const builderState =
    profile?.customThemeConfig &&
    Array.isArray(profile.customThemeConfig.sections)
      ? {
          ...DEFAULT_BUILDER_STATE,
          ...profile.customThemeConfig,
        }
      : isOwnerPreview
        ? localBuilderState
        : DEFAULT_BUILDER_STATE;
  const [localDarkOverride, setLocalDarkOverride] = useState(null);

  const isDark =
    localDarkOverride !== null
      ? localDarkOverride
      : builderState.surface === "dark";
  const bgClass = isDark
    ? "bg-zinc-950 text-zinc-100"
    : builderState.surface === "gray"
      ? "bg-[#F5F5F7] text-zinc-900"
      : "bg-white text-zinc-900";

  const safeBgImg = sanitizeCssBgUrl(builderState.pageBgImage);
  const pageStyle = {
    backgroundColor: builderState.pageBgColor || undefined,
    backgroundImage: safeBgImg ? `url('${safeBgImg}')` : undefined,
    backgroundSize: safeBgImg ? "cover" : undefined,
    backgroundPosition: safeBgImg ? "center" : undefined,
    backgroundAttachment: safeBgImg ? "fixed" : undefined,
    fontFamily: FONT_FAMILY_MAP[builderState.fontFamily || "sans"],
  };

  const maxW = Number(builderState.maxContainerWidth) || 960;

  return (
    <div
      style={pageStyle}
      className={cn("min-h-screen w-full transition-colors", bgClass)}
    >
      <main
        style={{ maxWidth: `${maxW}px` }}
        className="mx-auto flex flex-col gap-2 px-4 py-10 sm:px-6"
      >
        {builderState.sections.map((section) => {
          const visClass = getResponsiveVisibilityClasses(section);
          if (visClass === "hidden") return null;
          return (
            <div key={section.id} className={visClass}>
              <SectionRenderer
                section={section}
                displayName={displayName}
                rawUsername={rawUsername}
                profile={profile}
                projects={projects}
                onTrackClick={onTrackClick}
                onToggleUpvote={onToggleUpvote}
                upvotedIds={upvotedIds}
                isDark={isDark}
                onToggleDark={() => setLocalDarkOverride(!isDark)}
              />
            </div>
          );
        })}
      </main>
    </div>
  );
}
