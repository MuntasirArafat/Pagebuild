"use client";

import { motion } from "motion/react";
import { formatCompactCount } from "@/lib/achievement-badge";
import {
  BadgeCheck,
  MapPin,
  Calendar,
  Mail,
  ThumbsUp,
  Globe,
} from "lucide-react";
import { GithubCard } from "@/components/github-card";
import {
  FaXTwitter,
  FaInstagram,
  FaLinkedinIn,
  FaYoutube,
  FaGithub,
  FaTiktok,
} from "react-icons/fa6";
import {
  SiNextdotjs,
  SiReact,
  SiTypescript,
  SiJavascript,
  SiTailwindcss,
  SiSupabase,
  SiFigma,
  SiVercel,
  SiStripe,
  SiSwift,
  SiAppstore,
  SiPython,
} from "react-icons/si";
import { cn } from "@/lib/utils";
import { getSkillMeta } from "@/lib/skill-icons";
import { formatMrrDisplay } from "@/lib/format-mrr";

const SKILLS = [
  { name: "Next.js", Icon: SiNextdotjs, color: "#09090B" },
  { name: "React", Icon: SiReact, color: "#0EA5E9" },
  { name: "TypeScript", Icon: SiTypescript, color: "#3178C6" },
  { name: "JavaScript", Icon: SiJavascript, color: "#EAB308" },
  { name: "Tailwind CSS", Icon: SiTailwindcss, color: "#06B6D4" },
  { name: "Supabase", Icon: SiSupabase, color: "#10B981" },
  { name: "Figma", Icon: SiFigma, color: "#F24E1E" },
  { name: "Vercel", Icon: SiVercel, color: "#09090B" },
  { name: "Stripe", Icon: SiStripe, color: "#635BFF" },
  { name: "Swift", Icon: SiSwift, color: "#F05138" },
  { name: "App Store Connect", Icon: SiAppstore, color: "#0D96F6" },
  { name: "shadcn/ui", Icon: null, color: "#09090B" },
  { name: "Front End Developer", Icon: null, color: "#3F3F46" },
  { name: "REST APIs", Icon: null, color: "#18181B" },
  { name: "Python", Icon: SiPython, color: "#3776AB" },
];

const INITIAL_PROJECTS = [
  {
    id: "dp-templates",
    title: "DP's Templates",
    description: "Modern Next.js UI Library for Components & Templates",
    upvotes: 1,
    upvoted: false,
    visits: 229,
    iconType: "dpt",
  },
  {
    id: "emanuele-dev",
    title: "Emanuele Di Pietro",
    description: "iOS/Web Developer",
    upvotes: 0,
    upvoted: false,
    visits: 94,
    iconType: "dp",
  },
  {
    id: "my-ios-apps",
    title: "My iOS Apps by Emanuele Di Pietro",
    description: "Check out my 9 iOS Apps on the AppStore!",
    upvotes: 1,
    upvoted: true,
    visits: 322,
    iconType: "appstore",
  },
  {
    id: "portfolio-dp",
    title: "Portfolio - Emanuele Di Pietro",
    description: "iOS/Web Developer",
    upvotes: 2,
    upvoted: false,
    visits: 128,
    iconType: "dp",
  },
  {
    id: "indiedevs",
    title: "Pagebuild",
    description:
      "A personal developer portfolio platform offering live visit analytics, project click metrics, Stripe earnings insights and a...",
    upvotes: 1,
    upvoted: true,
    visits: 172,
    iconType: "indiedevs",
  },
  {
    id: "json-card",
    title: "JSON Business Card | Pagebuild",
    description: "Create your JSON business card for free in seconds",
    upvotes: 1,
    upvoted: true,
    visits: 90,
    iconType: "json",
  },
  {
    id: "follower-snapshot",
    title: "Follower Snapshot – Generate Follower Milestone Images",
    description:
      "Create and download crisp follower milestone images for Instagram, TikTok, YouTube, Twitter/X. Perfect for celebrating...",
    upvotes: 3,
    upvoted: true,
    visits: 137,
    iconType: "snapshot",
  },
];

function ProjectBadgeIcon({ type }) {
  switch (type) {
    case "dpt":
      return (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-zinc-900 text-xs font-bold text-white">
          P
        </div>
      );
    case "appstore":
      return (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-sky-500 text-white">
          <SiAppstore className="h-5 w-5" />
        </div>
      );
    case "indiedevs":
      return (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-zinc-900 text-xs font-bold text-white">
          <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" stroke="currentColor" strokeWidth="2.4">
            <path d="M7 17L17 7" />
            <path d="M7 7h6" />
            <path d="M11 17h6" />
          </svg>
        </div>
      );
    case "json":
      return (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-zinc-950 font-mono text-xs font-bold text-white">
          {"{ }"}
        </div>
      );
    case "snapshot":
      return (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-zinc-900 text-white">
          <div className="flex h-5 w-5 flex-col justify-between rounded-[3px] border border-zinc-400/50 bg-zinc-800 p-0.5">
            <div className="h-1 w-full rounded-[1px] bg-white" />
            <div className="h-1 w-3/4 rounded-[1px] bg-zinc-400" />
          </div>
        </div>
      );
    default:
      return (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-zinc-200 bg-zinc-100 text-xs font-bold text-zinc-800">
          DP
        </div>
      );
  }
}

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

function getSocialIcon(platform) {
  const lower = (platform || "").toLowerCase();
  if (lower.includes("email")) return Mail;
  if (lower.includes("x") || lower.includes("twitter")) return FaXTwitter;
  if (lower.includes("instagram")) return FaInstagram;
  if (lower.includes("linkedin")) return FaLinkedinIn;
  if (lower.includes("youtube")) return FaYoutube;
  if (lower.includes("github")) return FaGithub;
  if (lower.includes("tiktok")) return FaTiktok;
  return Globe;
}

export function IndieDevsProfileTheme({
  displayName,
  rawUsername,
  profile,
  projects: dbProjects,
  onTrackClick,
  onToggleUpvote,
  upvotedIds,
}) {
  const showMrr = profile?.preferences?.showMrr !== false;
  const showGithub = profile?.preferences?.showGithub !== false;

  const fullName = profile?.displayName || displayName;
  const handle = `@${(profile?.username || rawUsername).toLowerCase()}`;
  const initials = fullName.slice(0, 2).toUpperCase();
  const bio = profile?.bio || "";
  const location = profile?.location || "";
  const mrr = profile?.mrr || "";
  const avatarUrl = profile?.avatarUrl || "";
  const socialLinks = Array.isArray(profile?.socialLinks)
    ? profile.socialLinks
    : [];
  const skills =
    Array.isArray(profile?.skills) && profile.skills.length > 0
      ? profile.skills
      : [];
  const experience = Array.isArray(profile?.cvData?.experience)
    ? profile.cvData.experience
    : [];
  const projects = Array.isArray(dbProjects) ? dbProjects : [];
  const joinedLabel = profile?.createdAt
    ? new Date(profile.createdAt).toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : null;

  return (
    <div className="min-h-screen w-full bg-[#F5F5F7] text-zinc-900">
      <div className="mx-auto grid max-w-[1080px] grid-cols-1 gap-8 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-12 lg:py-14">
        {/* Left Profile Column */}
        <motion.aside
          initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="flex flex-col gap-5 lg:col-span-4"
        >
          {/* Avatar + Name + Bio */}
          <div className="flex flex-col gap-3">
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-zinc-800 via-zinc-700 to-zinc-900 text-xl font-bold text-white ring-2 ring-white shadow-sm"
            >
              {avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarUrl}
                  alt={fullName}
                  className="h-full w-full object-cover"
                />
              ) : (
                initials
              )}
            </motion.div>

            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-xl font-bold tracking-tight text-zinc-900">
                  {fullName}
                </h1>
                <BadgeCheck className="h-4 w-4 shrink-0 fill-amber-400 text-white" />
              </div>
              <p className="text-xs font-medium text-amber-600">{handle}</p>
            </div>

            {bio && (
              <p className="text-[13px] leading-relaxed text-zinc-700">{bio}</p>
            )}

            {/* Meta Info */}
            {(location || joinedLabel) && (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500">
                {location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {location}
                  </span>
                )}
                {joinedLabel && (
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    Joined {joinedLabel}
                  </span>
                )}
              </div>
            )}

            {/* MRR Badge */}
            {showMrr && formatMrrDisplay(mrr) && (
              <div>
                <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                  💵 {formatMrrDisplay(mrr)}
                </span>
              </div>
            )}

            {/* Social Icon Row */}
            {socialLinks.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {socialLinks.map((link, idx) => {
                  const Icon = getSocialIcon(link.platform);
                  const href = link.url || "#";
                  const isExternal = href.startsWith("http");
                  return (
                    <motion.a
                      key={link._id || `${link.platform}-${idx}`}
                      href={href}
                      target={isExternal ? "_blank" : undefined}
                      rel={isExternal ? "noreferrer" : undefined}
                      onClick={() => onTrackClick?.(null, link.platform)}
                      aria-label={link.platform}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.94 }}
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 20,
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200/90 bg-white text-zinc-800 shadow-2xs transition-colors hover:bg-zinc-100"
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </motion.a>
                  );
                })}
              </div>
            )}
          </div>

          {/* Skills */}
          {skills.length > 0 && (
            <div className="flex flex-col gap-2.5">
              <h2 className="text-xs font-semibold text-zinc-800">Skills</h2>
              <div className="flex flex-wrap gap-1.5">
                {skills.map((skillName) => {
                  const { Icon, color } = getSkillMeta(skillName);
                  return (
                    <span
                      key={skillName}
                      className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200/90 bg-white px-2.5 py-1 text-[11px] font-medium text-zinc-800 shadow-2xs"
                    >
                      <Icon
                        className="h-3 w-3 shrink-0"
                        style={{ color }}
                      />
                      <span>{skillName}</span>
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {/* Work Experience */}
          {experience.length > 0 && (
            <div className="flex flex-col gap-2.5">
              <h2 className="text-xs font-semibold text-zinc-800">
                Work Experience
              </h2>
              <div className="flex flex-col gap-2">
                {experience.map((exp, idx) => {
                  const iconSrc =
                    exp.imageUrl || getFaviconUrl(exp.companyUrl);
                  return (
                    <div
                      key={exp.id || `${exp.company}-${idx}`}
                      className="rounded-xl border border-zinc-200/90 bg-white p-3.5 shadow-2xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5">
                          {iconSrc && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={iconSrc}
                              alt={exp.company}
                              className="mt-0.5 h-7 w-7 shrink-0 rounded-md border border-zinc-200 object-cover"
                            />
                          )}
                          <div>
                            <div className="text-xs font-semibold text-zinc-900">
                              {exp.role}
                            </div>
                            {exp.companyUrl ? (
                              <a
                                href={exp.companyUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[11px] font-medium text-zinc-500 hover:text-zinc-900 hover:underline"
                              >
                                {exp.company}
                              </a>
                            ) : (
                              <div className="text-[11px] font-medium text-zinc-500">
                                {exp.company}
                              </div>
                            )}
                          </div>
                        </div>
                        <span className="shrink-0 rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600 tabular-nums">
                          {exp.period}
                        </span>
                      </div>
                      {exp.summary && (
                        <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-600">
                          {exp.summary}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </motion.aside>

        {/* Right Content Column */}
        <motion.main
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.06, ease: "easeOut" }}
          className="flex flex-col gap-7 lg:col-span-8"
        >
          {/* Projects Bento Grid */}
          <section className="flex flex-col gap-3">
            <h2 className="text-xs font-semibold text-zinc-700">Projects</h2>
            {projects.length === 0 ? (
              <div className="rounded-xl border border-dashed border-zinc-300 bg-white/70 p-8 text-center text-xs text-zinc-500">
                No projects published yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {projects.map((proj, idx) => {
                  const id = String(proj._id || proj.id || idx);
                  const hasUrl = Boolean(proj.url && String(proj.url).trim());
                  const isUpvoted = Boolean(upvotedIds?.has(id));
                  const upvoteCount = proj.upvotes || 0;
                  const visitCount = proj.clicks ?? proj.visits ?? 0;
                  return (
                    <motion.div
                      key={id}
                      initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      transition={{
                        duration: 0.35,
                        delay: 0.08 + idx * 0.05,
                        ease: "easeOut",
                      }}
                      whileHover={hasUrl ? { y: -2 } : undefined}
                      onClick={() => {
                        if (!hasUrl) return;
                        onTrackClick?.(id);
                        const targetUrl = proj.url.startsWith("http")
                          ? proj.url
                          : `https://${proj.url}`;
                        window.open(targetUrl, "_blank", "noopener,noreferrer");
                      }}
                      className={cn(
                        "flex flex-col justify-between gap-3 rounded-xl border border-zinc-200/90 bg-white p-4 shadow-2xs transition-shadow",
                        hasUrl ? "cursor-pointer hover:shadow-md" : "cursor-default"
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        {(proj.imageUrl || getFaviconUrl(proj.url)) ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={proj.imageUrl || getFaviconUrl(proj.url)}
                            alt={proj.title}
                            className="h-9 w-9 shrink-0 rounded-md border border-zinc-200 object-cover"
                          />
                        ) : (
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-zinc-200 bg-zinc-100 text-xs font-bold text-zinc-800">
                            {proj.title?.slice(0, 2).toUpperCase() || "PR"}
                          </div>
                        )}

                        <div className="flex flex-col items-end">
                          <span className="text-[10px] text-zinc-400">
                            Times visited
                          </span>
                          <div className="mt-0.5 flex items-center gap-2">
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.9 }}
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                onToggleUpvote?.(id);
                              }}
                              className={cn(
                                "inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] font-semibold transition-colors",
                                isUpvoted
                                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                  : "border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-100"
                              )}
                            >
                              <ThumbsUp
                                className={cn(
                                  "h-2.5 w-2.5",
                                  isUpvoted && "fill-emerald-600 text-emerald-600"
                                )}
                              />
                              <span className="tabular-nums">{formatCompactCount(upvoteCount)}</span>
                            </motion.button>
                            <span className="text-sm font-bold text-zinc-900 tabular-nums">
                              {formatCompactCount(visitCount)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-sm font-semibold text-zinc-900">
                          {proj.title}
                        </h3>
                        <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-zinc-500">
                          {proj.description}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </section>

          {/* GitHub Contributions & Pinned Repos */}
          {showGithub && (
            <section className="flex flex-col gap-3">
              <h2 className="text-xs font-semibold text-zinc-700">Github</h2>
              <GithubCard profile={profile} />
            </section>
          )}
        </motion.main>
      </div>
    </div>
  );
}
