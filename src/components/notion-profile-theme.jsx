"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { formatCompactCount } from "@/lib/achievement-badge";
import {
  IconArrowUpRight,
  IconBuilding,
  IconCalendar,
  IconFolder,
  IconHistory,
  IconMail,
  IconMapPin,
  IconMoon,
  IconSparkles,
  IconStack2,
  IconStar,
  IconSun,
  IconThumbUp,
  IconThumbUpFilled,
  IconWorld,
} from "@tabler/icons-react";
import {
  FaGithub,
  FaLinkedinIn,
  FaXTwitter,
  FaYoutube,
  FaInstagram,
  FaDribbble,
} from "react-icons/fa6";
import { GithubCard } from "@/components/github-card";
import { getSkillMeta } from "@/lib/skill-icons";
import { formatMrrDisplay } from "@/lib/format-mrr";
import { cn } from "@/lib/utils";

function getSocialIcon(platform) {
  const lower = (platform || "").toLowerCase();
  if (lower.includes("email")) return IconMail;
  if (lower.includes("github")) return FaGithub;
  if (lower.includes("linkedin")) return FaLinkedinIn;
  if (lower.includes("youtube")) return FaYoutube;
  if (lower.includes("instagram")) return FaInstagram;
  if (lower.includes("dribbble")) return FaDribbble;
  if (lower.includes("x") || lower.includes("twitter")) return FaXTwitter;
  return IconWorld;
}

export function NotionProfileTheme({
  displayName = "Creator",
  rawUsername = "user",
  profile = null,
  projects: dbProjects = [],
  onTrackClick = null,
  onToggleUpvote = null,
  upvotedIds = null,
}) {
  const [darkMode, setDarkMode] = useState(false);
  const [skillTab, setSkillTab] = useState("software"); // software | experience
  const [projectTab, setProjectTab] = useState("featured"); // featured | all

  const fullName = profile?.displayName || displayName || "Creator";
  const handle = `@${(profile?.username || rawUsername).toLowerCase()}`;
  const location = profile?.location || "";
  const mrr = profile?.mrr || "";
  const formattedMrr = formatMrrDisplay(mrr);
  const showMrr = profile?.preferences?.showMrr !== false;
  const bio = profile?.bio || "";
  const avatarUrl = profile?.avatarUrl || "";
  const socialLinks = Array.isArray(profile?.socialLinks)
    ? profile.socialLinks
    : [];
  const projects = Array.isArray(dbProjects) ? dbProjects : [];
  const skills = Array.isArray(profile?.skills) ? profile.skills : [];
  const experience = Array.isArray(profile?.cvData?.experience)
    ? profile.cvData.experience
    : [];

  const emailLink = socialLinks.find((l) =>
    (l.platform || "").toLowerCase().includes("email")
  );
  const primaryContactUrl = emailLink?.url || socialLinks[0]?.url || "";

  const featuredProjects = projects.filter((p) => Boolean(p.featured));
  const visibleProjects =
    projectTab === "featured"
      ? featuredProjects.length > 0
        ? featuredProjects
        : projects.slice(0, 4)
      : projects;

  const cardCls = darkMode
    ? "border-zinc-800 bg-zinc-900/70 text-zinc-100 hover:border-zinc-700"
    : "border-zinc-200/90 bg-white text-zinc-900 hover:border-zinc-300";
  const mutedCls = darkMode ? "text-zinc-400" : "text-zinc-500";
  const tabBorderCls = darkMode ? "border-zinc-800" : "border-zinc-200";

  return (
    <div
      className={cn(
        "min-h-screen w-full transition-colors duration-200",
        darkMode ? "bg-[#111113] text-zinc-100" : "bg-white text-zinc-900"
      )}
    >
      <main className="mx-auto flex max-w-[780px] flex-col gap-12 px-5 py-12 sm:px-8 sm:py-16">
        {/* Top Bar + Portfolio Title */}
        <div className="flex items-center justify-between">
          <span className="text-2xl font-bold tracking-tight sm:text-[28px]">
            Portfolio
          </span>

          <div className="flex items-center gap-2">
            {showMrr && formattedMrr && (
              <span
                className={cn(
                  "rounded-md border px-2 py-0.5 text-xs font-medium",
                  darkMode
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                    : "border-zinc-200 bg-zinc-50 text-zinc-700"
                )}
              >
                {formattedMrr} MRR
              </span>
            )}
            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              aria-label="Toggle theme"
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-md border transition-colors",
                darkMode
                  ? "border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
                  : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50"
              )}
            >
              {darkMode ? (
                <IconSun className="h-4 w-4" stroke={1.8} />
              ) : (
                <IconMoon className="h-4 w-4" stroke={1.8} />
              )}
            </button>
          </div>
        </div>

        {/* Hero Section */}
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="flex flex-col-reverse items-start justify-between gap-8 sm:flex-row sm:items-center"
        >
          <div className="flex max-w-[460px] flex-col gap-3.5">
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
              Hello, I&apos;m {fullName}.
            </h1>
            {bio && (
              <p
                className={cn(
                  "text-sm leading-relaxed",
                  darkMode ? "text-zinc-300" : "text-zinc-600"
                )}
              >
                {bio}
              </p>
            )}
            <div className={cn("flex flex-wrap items-center gap-2 text-xs", mutedCls)}>
              <span>{handle}</span>
              {location && (
                <>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <IconMapPin className="h-3.5 w-3.5" stroke={1.8} />
                    {location}
                  </span>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {primaryContactUrl && (
                <a
                  href={primaryContactUrl}
                  target={
                    primaryContactUrl.startsWith("http") ? "_blank" : undefined
                  }
                  rel={
                    primaryContactUrl.startsWith("http")
                      ? "noreferrer"
                      : undefined
                  }
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium shadow-2xs transition-colors",
                    cardCls
                  )}
                >
                  <IconCalendar className="h-3.5 w-3.5 opacity-75" stroke={1.8} />
                  <span>Get in touch</span>
                </a>
              )}
              {socialLinks.map((link, idx) => {
                const Icon = getSocialIcon(link.platform);
                const href = link.url || "#";
                const isExternal = href.startsWith("http");
                return (
                  <a
                    key={link._id || `${link.platform}-${idx}`}
                    href={href}
                    target={isExternal ? "_blank" : undefined}
                    rel={isExternal ? "noreferrer" : undefined}
                    onClick={() => onTrackClick?.(null, link.platform)}
                    title={link.platform}
                    className={cn(
                      "inline-flex h-8 w-8 items-center justify-center rounded-md border shadow-2xs transition-colors",
                      cardCls
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </a>
                );
              })}
            </div>
          </div>

          <div
            className={cn(
              "flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-full border sm:h-36 sm:w-36",
              darkMode
                ? "border-zinc-800 bg-zinc-900"
                : "border-zinc-200 bg-zinc-50"
            )}
          >
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarUrl}
                alt={fullName}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-3xl font-bold tracking-tight">
                {fullName.slice(0, 2).toUpperCase()}
              </span>
            )}
          </div>
        </motion.section>

        {/* Skills & Experience Section */}
        {(skills.length > 0 || experience.length > 0) && (
          <section className="flex flex-col gap-4">
            <h2 className="text-lg font-bold tracking-tight">
              Skills &amp; Background
            </h2>

            <div className={cn("flex items-center gap-5 border-b text-xs", tabBorderCls)}>
              {skills.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSkillTab("software")}
                  className={cn(
                    "-mb-px inline-flex items-center gap-1.5 border-b-2 pb-2 font-medium transition-colors",
                    skillTab === "software"
                      ? darkMode
                        ? "border-white text-white"
                        : "border-zinc-900 text-zinc-900"
                      : cn("border-transparent hover:text-zinc-700", mutedCls)
                  )}
                >
                  <IconStack2 className="h-3.5 w-3.5" stroke={1.8} />
                  <span>Stack &amp; Tools</span>
                </button>
              )}
              {experience.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSkillTab("experience")}
                  className={cn(
                    "-mb-px inline-flex items-center gap-1.5 border-b-2 pb-2 font-medium transition-colors",
                    skillTab === "experience" || skills.length === 0
                      ? darkMode
                        ? "border-white text-white"
                        : "border-zinc-900 text-zinc-900"
                      : cn("border-transparent hover:text-zinc-700", mutedCls)
                  )}
                >
                  <IconSparkles className="h-3.5 w-3.5" stroke={1.8} />
                  <span>Experience</span>
                </button>
              )}
            </div>

            {skillTab === "software" && skills.length > 0 ? (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3">
                {skills.map((skillName) => {
                  const { Icon, color, darkColor } = getSkillMeta(skillName);
                  return (
                    <div
                      key={skillName}
                      className={cn(
                        "flex items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-xs font-medium shadow-2xs transition-colors",
                        cardCls
                      )}
                    >
                      <Icon
                        className="h-4 w-4 shrink-0"
                        style={{
                          color: darkMode && darkColor ? darkColor : color,
                        }}
                      />
                      <span className="truncate">{skillName}</span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                {experience.map((item, idx) => (
                  <div
                    key={item.id || `${item.company}-${idx}`}
                    className={cn(
                      "flex flex-col justify-between gap-2 rounded-lg border p-3.5 shadow-2xs sm:flex-row sm:items-center",
                      cardCls
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={cn(
                          "flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-md border",
                          tabBorderCls
                        )}
                      >
                        {item.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.imageUrl}
                            alt={item.company}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <IconBuilding className={cn("h-4 w-4", mutedCls)} stroke={1.8} />
                        )}
                      </div>
                      <div>
                        <div className="text-xs font-semibold">{item.role}</div>
                        <div className={cn("text-[11px]", mutedCls)}>
                          {item.company}
                        </div>
                        {item.summary && (
                          <p className={cn("mt-1 text-[11px] leading-relaxed", mutedCls)}>
                            {item.summary}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className={cn("shrink-0 text-[11px] tabular-nums", mutedCls)}>
                      {item.period}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Projects Section */}
        <section className="flex flex-col gap-4">
          <h2 className="text-lg font-bold tracking-tight">Projects</h2>

          <div className={cn("flex items-center gap-5 border-b text-xs", tabBorderCls)}>
            <button
              type="button"
              onClick={() => setProjectTab("featured")}
              className={cn(
                "-mb-px inline-flex items-center gap-1.5 border-b-2 pb-2 font-medium transition-colors",
                projectTab === "featured"
                  ? darkMode
                    ? "border-white text-white"
                    : "border-zinc-900 text-zinc-900"
                  : cn("border-transparent hover:text-zinc-700", mutedCls)
              )}
            >
              <IconStar className="h-3.5 w-3.5" stroke={1.8} />
              <span>Featured</span>
            </button>
            <button
              type="button"
              onClick={() => setProjectTab("all")}
              className={cn(
                "-mb-px inline-flex items-center gap-1.5 border-b-2 pb-2 font-medium transition-colors",
                projectTab === "all"
                  ? darkMode
                    ? "border-white text-white"
                    : "border-zinc-900 text-zinc-900"
                  : cn("border-transparent hover:text-zinc-700", mutedCls)
              )}
            >
              <IconHistory className="h-3.5 w-3.5" stroke={1.8} />
              <span>All Projects ({projects.length})</span>
            </button>
          </div>

          {visibleProjects.length === 0 ? (
            <p className={cn("text-xs", mutedCls)}>No projects published yet.</p>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {visibleProjects.map((proj, idx) => {
                const id = String(proj._id || proj.id || idx);
                const clickable = Boolean(proj.url && String(proj.url).trim());
                const href = clickable
                  ? proj.url.startsWith("http")
                    ? proj.url
                    : `https://${proj.url}`
                  : null;
                const isUpvoted = Boolean(upvotedIds?.has(id));
                return (
                  <div
                    key={id}
                    onClick={() => {
                      if (!clickable || !href) return;
                      onTrackClick?.(id, null);
                      window.open(href, "_blank", "noopener,noreferrer");
                    }}
                    className={cn(
                      "group flex flex-col justify-between gap-3 rounded-lg border p-4 shadow-2xs transition-all",
                      clickable ? "cursor-pointer" : "cursor-default",
                      cardCls
                    )}
                  >
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          {proj.imageUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={proj.imageUrl}
                              alt={proj.title}
                              className="h-4 w-4 shrink-0 rounded-xs object-cover"
                            />
                          ) : (
                            <IconFolder className={cn("h-4 w-4 shrink-0", mutedCls)} stroke={1.8} />
                          )}
                          <h3 className="truncate text-sm font-semibold">
                            {proj.title}
                          </h3>
                        </div>
                        {clickable && (
                          <IconArrowUpRight
                            className={cn(
                              "h-3.5 w-3.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-100",
                              mutedCls
                            )}
                            stroke={1.8}
                          />
                        )}
                      </div>
                      {proj.description && (
                        <p className={cn("line-clamp-2 text-xs leading-relaxed", mutedCls)}>
                          {proj.description}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span
                        className={cn(
                          "rounded px-2 py-0.5 text-[11px] font-medium",
                          darkMode
                            ? "bg-zinc-800 text-zinc-300"
                            : "bg-zinc-100 text-zinc-600"
                        )}
                      >
                        {clickable
                          ? proj.url.replace(/^https?:\/\//, "").split("/")[0]
                          : "Project"}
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
                            "inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[11px] font-medium transition-colors",
                            isUpvoted
                              ? darkMode
                                ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-400"
                                : "border-emerald-200 bg-emerald-50 text-emerald-700"
                              : darkMode
                                ? "border-zinc-700 bg-zinc-800/70 text-zinc-300 hover:bg-zinc-800"
                                : "border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-100"
                          )}
                        >
                          {isUpvoted ? (
                            <IconThumbUpFilled className="h-3 w-3" />
                          ) : (
                            <IconThumbUp className="h-3 w-3" stroke={1.8} />
                          )}
                          <span className="tabular-nums">{formatCompactCount(proj.upvotes || 0)}</span>
                        </button>
                        {clickable && (
                          <span className={cn("text-[11px] tabular-nums", mutedCls)}>
                            {formatCompactCount(proj.clicks || 0)} visits
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* GitHub Activity */}
        {profile?.preferences?.showGithub !== false && (
          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-bold tracking-tight">GitHub</h2>
            <GithubCard darkMode={darkMode} profile={profile} />
          </section>
        )}
      </main>
    </div>
  );
}
