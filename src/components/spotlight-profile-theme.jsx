"use client";

import { motion } from "motion/react";
import { formatCompactCount } from "@/lib/achievement-badge";
import {
  ArrowUpRight,
  BadgeCheck,
  DollarSign,
  Globe,
  Mail,
  MapPin,
  ThumbsUp,
} from "lucide-react";
import {
  FaGithub,
  FaLinkedinIn,
  FaXTwitter,
  FaYoutube,
  FaInstagram,
  FaTiktok,
} from "react-icons/fa6";
import {
  SiNextdotjs,
  SiReact,
  SiTypescript,
  SiTailwindcss,
  SiSwift,
  SiNodedotjs,
  SiPostgresql,
  SiSupabase,
} from "react-icons/si";
import { GithubCard } from "@/components/github-card";
import { getSkillMeta } from "@/lib/skill-icons";
import { formatMrrDisplay } from "@/lib/format-mrr";
import { cn } from "@/lib/utils";

const STACK = [
  { name: "Next.js", Icon: SiNextdotjs, color: "#FFFFFF" },
  { name: "React", Icon: SiReact, color: "#38BDF8" },
  { name: "TypeScript", Icon: SiTypescript, color: "#3B82F6" },
  { name: "Tailwind CSS", Icon: SiTailwindcss, color: "#22D3EE" },
  { name: "Swift", Icon: SiSwift, color: "#FB7185" },
  { name: "Node.js", Icon: SiNodedotjs, color: "#4ADE80" },
  { name: "PostgreSQL", Icon: SiPostgresql, color: "#60A5FA" },
  { name: "Supabase", Icon: SiSupabase, color: "#34D399" },
];

function getSocialIcon(platform) {
  const lower = (platform || "").toLowerCase();
  if (lower.includes("email")) return Mail;
  if (lower.includes("x") || lower.includes("twitter")) return FaXTwitter;
  if (lower.includes("github")) return FaGithub;
  if (lower.includes("linkedin")) return FaLinkedinIn;
  if (lower.includes("youtube")) return FaYoutube;
  if (lower.includes("instagram")) return FaInstagram;
  if (lower.includes("tiktok")) return FaTiktok;
  return Globe;
}

export function SpotlightProfileTheme({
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
    <div className="relative min-h-screen w-full overflow-hidden bg-[#09090D] text-zinc-100">
      {/* Subtle top indigo spotlight glow */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px]"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 50% 0%, rgba(91, 92, 230, 0.22), transparent 70%)",
        }}
      />

      <main className="relative z-10 mx-auto flex max-w-[820px] flex-col gap-8 px-4 py-12 sm:px-6 sm:py-16">
        {/* Hero Card */}
        <motion.section
          initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="flex flex-col gap-5 rounded-xl border border-zinc-800/90 bg-zinc-900/60 p-6 backdrop-blur-md"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#5B5CE6] to-indigo-900 text-lg font-bold text-white ring-2 ring-indigo-500/30">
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
                  <h1 className="text-xl font-bold tracking-tight text-white">
                    {fullName}
                  </h1>
                  <BadgeCheck className="h-4 w-4 fill-amber-400 text-zinc-950" />
                </div>
                <p className="text-xs text-zinc-400">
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
                <span className="inline-flex w-fit items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-400">
                  <DollarSign className="h-3.5 w-3.5" />
                  <span>
                    {formatMrrDisplay(mrr)
                      .replace(/^\$/, "")
                      .replace(/\/M$/i, "")}
                    /month
                  </span>
                </span>
              )}
          </div>

          {bio && <p className="text-sm leading-relaxed text-zinc-300">{bio}</p>}

          {socialLinks.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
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
                    className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-950/70 px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-700 hover:text-white"
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{link.platform}</span>
                  </motion.a>
                );
              })}
            </div>
          )}
        </motion.section>

        {/* Projects */}
        <section className="flex flex-col gap-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Featured Projects
          </h2>
          {projects.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-900/40 p-6 text-center text-xs text-zinc-500">
              No projects published yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                    transition={{ duration: 0.35, delay: 0.06 + idx * 0.05 }}
                    whileHover={hasUrl ? { y: -2 } : undefined}
                    className={cn(
                      "group flex flex-col justify-between gap-3 rounded-xl border border-zinc-800/90 bg-zinc-900/60 p-4 transition-colors",
                      hasUrl
                        ? "cursor-pointer hover:border-indigo-500/40 hover:bg-zinc-900"
                        : "cursor-default"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-md border border-zinc-800 bg-zinc-950 px-2 py-0.5 text-[10px] font-medium text-zinc-400">
                        {hasUrl ? "Live" : "Project"}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            onToggleUpvote?.(id);
                          }}
                          className={cn(
                            "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors",
                            isUpvoted
                              ? "border-indigo-500/50 bg-indigo-500/20 text-indigo-300"
                              : "border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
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
                          <ArrowUpRight className="h-4 w-4 text-zinc-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-indigo-400" />
                        )}
                      </div>
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-white">
                        {proj.title}
                      </h3>
                      <p className="mt-1 text-xs text-zinc-400">
                        {proj.description}
                      </p>
                    </div>
                    {hasUrl && (
                      <span className="font-mono text-[11px] text-zinc-500">
                        {formatCompactCount(proj.clicks || 0)} visits
                      </span>
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}
        </section>

        {/* Stack & Experience */}
        {(skills.length > 0 || experience.length > 0) && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
            {skills.length > 0 && (
              <section className="flex flex-col gap-3 md:col-span-6">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Tech Stack
                </h2>
                <div className="flex flex-wrap gap-2 rounded-xl border border-zinc-800/90 bg-zinc-900/60 p-4">
                  {skills.map((skillName) => {
                    const { Icon, color, darkColor } = getSkillMeta(skillName);
                    return (
                      <span
                        key={skillName}
                        className="inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-950/80 px-2.5 py-1 text-xs font-medium text-zinc-200"
                      >
                        <Icon
                          className="h-3.5 w-3.5 shrink-0"
                          style={{ color: darkColor || color }}
                        />
                        <span>{skillName}</span>
                      </span>
                    );
                  })}
                </div>
              </section>
            )}

            {experience.length > 0 && (
              <section className="flex flex-col gap-3 md:col-span-6">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Experience
                </h2>
                <div className="flex flex-col gap-3 rounded-xl border border-zinc-800/90 bg-zinc-900/60 p-4">
                  {experience.map((exp, idx) => (
                    <div
                      key={`${exp.company}-${idx}`}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-zinc-100">
                          {exp.role}
                        </div>
                        <div className="text-zinc-400">{exp.company}</div>
                      </div>
                      <span className="shrink-0 font-mono text-[11px] text-zinc-500">
                        {exp.period}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* GitHub */}
        {profile?.preferences?.showGithub !== false && (
          <section className="flex flex-col gap-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Github
            </h2>
            <GithubCard darkMode profile={profile} />
          </section>
        )}
      </main>
    </div>
  );
}
