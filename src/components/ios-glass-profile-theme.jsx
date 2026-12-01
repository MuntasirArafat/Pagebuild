"use client";

import { motion } from "motion/react";
import { formatCompactCount } from "@/lib/achievement-badge";
import {
  BadgeCheck,
  MapPin,
  DollarSign,
  ThumbsUp,
  ArrowUpRight,
  Globe,
  Mail,
} from "lucide-react";
import {
  FaXTwitter,
  FaGithub,
  FaInstagram,
  FaLinkedinIn,
  FaYoutube,
  FaTiktok,
} from "react-icons/fa6";
import {
  SiNextdotjs,
  SiReact,
  SiTypescript,
  SiTailwindcss,
  SiSwift,
  SiSupabase,
  SiAppstore,
} from "react-icons/si";
import { GithubCard } from "@/components/github-card";
import { cn } from "@/lib/utils";
import { getSkillMeta } from "@/lib/skill-icons";
import { formatMrrDisplay } from "@/lib/format-mrr";

const SKILLS = [
  { name: "Swift", Icon: SiSwift, color: "#F05138" },
  { name: "App Store", Icon: SiAppstore, color: "#0D96F6" },
  { name: "Next.js", Icon: SiNextdotjs, color: "#09090B" },
  { name: "React", Icon: SiReact, color: "#0EA5E9" },
  { name: "TypeScript", Icon: SiTypescript, color: "#3178C6" },
  { name: "Tailwind", Icon: SiTailwindcss, color: "#06B6D4" },
  { name: "Supabase", Icon: SiSupabase, color: "#10B981" },
];

function getSocialIcon(platform) {
  const lower = (platform || "").toLowerCase();
  if (lower.includes("email")) return Mail;
  if (lower.includes("x") || lower.includes("twitter")) return FaXTwitter;
  if (lower.includes("github")) return FaGithub;
  if (lower.includes("instagram")) return FaInstagram;
  if (lower.includes("linkedin")) return FaLinkedinIn;
  if (lower.includes("youtube")) return FaYoutube;
  if (lower.includes("tiktok")) return FaTiktok;
  return Globe;
}

const LIQUID_GLASS_CARD =
  "border border-white/80 bg-gradient-to-br from-white/60 via-white/35 to-white/15 backdrop-blur-2xl shadow-[inset_0_1px_1px_rgba(255,255,255,0.95),0_12px_36px_rgba(37,99,235,0.12)]";

export function IosGlassProfileTheme({
  displayName,
  rawUsername,
  profile,
  projects: dbProjects,
  onTrackClick,
  onToggleUpvote,
  upvotedIds,
}) {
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
  const projects = Array.isArray(dbProjects) ? dbProjects : [];
  const skills = Array.isArray(profile?.skills) ? profile.skills : [];
  const experience = Array.isArray(profile?.cvData?.experience)
    ? profile.cvData.experience
    : [];

  return (
    <div
      className="relative min-h-screen w-full overflow-hidden bg-cover bg-center bg-fixed text-zinc-900"
      style={{ backgroundImage: "url('/images/sky-clouds.jpg')" }}
    >
      <main className="relative z-10 mx-auto flex max-w-[840px] flex-col gap-5 px-4 py-10 sm:px-6 sm:py-14">
        {/* Liquid Glass Hero Widget */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className={cn("rounded-xl p-6", LIQUID_GLASS_CARD)}
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-blue-600 to-indigo-700 text-lg font-bold text-white ring-2 ring-white/80 shadow-md">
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
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h1 className="text-xl font-bold tracking-tight text-zinc-900">
                    {fullName}
                  </h1>
                  <BadgeCheck className="h-4 w-4 fill-amber-400 text-white" />
                </div>
                <p className="text-xs text-zinc-700">
                  {handle}
                  {location && (
                    <>
                      {" · "}
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {location}
                      </span>
                    </>
                  )}
                </p>
              </div>
            </div>

            {profile?.preferences?.showMrr !== false &&
              formatMrrDisplay(mrr) && (
                <span className="inline-flex w-fit items-center gap-1 rounded-md border border-white/80 bg-white/55 px-2.5 py-1 text-xs font-semibold text-emerald-700 backdrop-blur-md">
                  <DollarSign className="h-3.5 w-3.5 text-emerald-600" />
                  <span>{formatMrrDisplay(mrr).replace(/^\$/, "")}</span>
                </span>
              )}
          </div>

          {bio && (
            <p className="mt-4 text-sm leading-relaxed text-zinc-800">{bio}</p>
          )}

          {socialLinks.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {socialLinks.map((link, idx) => {
                const Icon = getSocialIcon(link.platform);
                const href = link.url || "#";
                return (
                  <motion.a
                    key={link._id || `${link.platform}-${idx}`}
                    href={href}
                    target={href.startsWith("http") ? "_blank" : undefined}
                    rel={href.startsWith("http") ? "noreferrer" : undefined}
                    onClick={() => onTrackClick?.(null, link.platform)}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    aria-label={link.platform}
                    className="flex h-9 w-9 items-center justify-center rounded-md border border-white/85 bg-white/55 text-zinc-800 shadow-2xs backdrop-blur-md transition-colors hover:bg-white/80"
                  >
                    <Icon className="h-4 w-4" />
                  </motion.a>
                );
              })}
            </div>
          )}
        </motion.section>

        {/* Liquid Glass Projects Grid */}
        {projects.length === 0 ? (
          <section
            className={cn(
              "rounded-xl p-6 text-center text-xs text-zinc-700",
              LIQUID_GLASS_CARD
            )}
          >
            No projects published yet.
          </section>
        ) : (
          <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {projects.map((proj, idx) => {
              const id = String(proj._id || proj.id || idx);
              const hasUrl = Boolean(proj.url && String(proj.url).trim());
              const href = hasUrl
                ? proj.url.startsWith("http")
                  ? proj.url
                  : `https://${proj.url}`
                : null;
              const isUpvoted = Boolean(upvotedIds?.has(id));
              return (
                <motion.div
                  key={id}
                  onClick={() => {
                    if (!hasUrl || !href) return;
                    onTrackClick?.(id);
                    window.open(href, "_blank", "noopener,noreferrer");
                  }}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.05 + idx * 0.04 }}
                  whileHover={hasUrl ? { scale: 1.015 } : undefined}
                  className={cn(
                    "group flex items-center justify-between gap-3 rounded-xl p-4 transition-all",
                    hasUrl ? "cursor-pointer" : "cursor-default",
                    LIQUID_GLASS_CARD
                  )}
                >
                  <div className="flex items-center gap-3">
                    {proj.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={proj.imageUrl}
                        alt={proj.title}
                        className="h-11 w-11 shrink-0 rounded-xl object-cover shadow-sm"
                      />
                    ) : (
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-xs font-bold text-white shadow-sm">
                        {proj.title?.slice(0, 2).toUpperCase() || "PR"}
                      </div>
                    )}
                    <div>
                      <div className="flex items-center gap-1 text-sm font-semibold text-zinc-900">
                        <span>{proj.title}</span>
                        {hasUrl && (
                          <ArrowUpRight className="h-3.5 w-3.5 opacity-50 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        )}
                      </div>
                      <p className="text-xs text-zinc-700">
                        {proj.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onToggleUpvote?.(id);
                      }}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] font-semibold transition-colors",
                        isUpvoted
                          ? "border-emerald-300 bg-emerald-500/20 text-emerald-800"
                          : "border-white/70 bg-white/50 text-zinc-700 hover:bg-white/80"
                      )}
                    >
                      <ThumbsUp
                        className={cn(
                          "h-3 w-3",
                          isUpvoted && "fill-current"
                        )}
                      />
                      <span className="tabular-nums">{formatCompactCount(proj.upvotes || 0)}</span>
                    </button>
                    {hasUrl && (
                      <span className="font-mono text-xs font-bold text-zinc-900 tabular-nums">
                        {formatCompactCount(proj.clicks || 0)}
                      </span>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </section>
        )}

        {/* Liquid Glass Skills Widget */}
        {skills.length > 0 && (
          <section className={cn("rounded-xl p-4", LIQUID_GLASS_CARD)}>
            <div className="mb-2.5 text-xs font-semibold text-zinc-700">
              Skills &amp; Stack
            </div>
            <div className="flex flex-wrap gap-1.5">
              {skills.map((skillName) => {
                const { Icon, color } = getSkillMeta(skillName);
                return (
                  <span
                    key={skillName}
                    className="inline-flex items-center gap-1.5 rounded-md border border-white/85 bg-white/60 px-2.5 py-1 text-xs font-medium text-zinc-800 backdrop-blur-md"
                  >
                    <Icon
                      className="h-3.5 w-3.5 shrink-0"
                      style={{ color }}
                    />
                    <span>{skillName}</span>
                  </span>
                );
              })}
            </div>
          </section>
        )}

        {/* Liquid Glass Experience Widget */}
        {experience.length > 0 && (
          <section className={cn("rounded-xl p-4", LIQUID_GLASS_CARD)}>
            <div className="mb-2.5 text-xs font-semibold text-zinc-700">
              Experience
            </div>
            <div className="flex flex-col gap-2.5">
              {experience.map((exp, idx) => (
                <div
                  key={exp.id || `${exp.company}-${idx}`}
                  className="rounded-lg border border-white/75 bg-white/45 p-3 backdrop-blur-md"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      {exp.imageUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={exp.imageUrl}
                          alt={exp.company}
                          className="mt-0.5 h-7 w-7 shrink-0 rounded-md object-cover"
                        />
                      )}
                      <div>
                        <div className="text-sm font-semibold text-zinc-900">
                          {exp.role}
                        </div>
                        <div className="text-xs text-zinc-700">
                          {exp.company}
                        </div>
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] font-medium text-zinc-600 tabular-nums">
                      {exp.period}
                    </span>
                  </div>
                  {exp.summary && (
                    <p className="mt-1 text-xs leading-relaxed text-zinc-700">
                      {exp.summary}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Liquid Glass GitHub Widget */}
        {profile?.preferences?.showGithub !== false && (
          <section className={cn("rounded-xl p-1", LIQUID_GLASS_CARD)}>
            <GithubCard profile={profile} />
          </section>
        )}
      </main>
    </div>
  );
}
