"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { formatCompactCount } from "@/lib/achievement-badge";
import { ArrowUpRight, Sun, Moon, Globe, Mail, ThumbsUp } from "lucide-react";
import {
  FaGithub,
  FaXTwitter,
  FaLinkedinIn,
  FaInstagram,
  FaYoutube,
  FaTiktok,
} from "react-icons/fa6";
import { GithubCard } from "@/components/github-card";
import { cn } from "@/lib/utils";
import { formatMrrDisplay } from "@/lib/format-mrr";

function getSocialIcon(platform) {
  const lower = (platform || "").toLowerCase();
  if (lower.includes("email")) return Mail;
  if (lower.includes("x") || lower.includes("twitter")) return FaXTwitter;
  if (lower.includes("github")) return FaGithub;
  if (lower.includes("linkedin")) return FaLinkedinIn;
  if (lower.includes("instagram")) return FaInstagram;
  if (lower.includes("youtube")) return FaYoutube;
  if (lower.includes("tiktok")) return FaTiktok;
  return Globe;
}

export function MinimalProfileTheme({
  displayName,
  rawUsername,
  profile,
  projects: dbProjects,
  onTrackClick,
  onToggleUpvote,
  upvotedIds,
}) {
  const [darkMode, setDarkMode] = useState(false);

  const fullName = profile?.displayName || displayName;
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

  return (
    <div
      className={cn(
        "min-h-screen w-full transition-colors duration-200",
        darkMode ? "bg-zinc-950 text-zinc-100" : "bg-[#FCFCFC] text-zinc-900"
      )}
    >
      <main className="mx-auto flex max-w-[580px] flex-col gap-12 px-5 py-16 sm:py-24">
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="flex flex-col gap-5"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <div
                className={cn(
                  "flex h-11 w-11 items-center justify-center overflow-hidden rounded-md text-xs font-bold",
                  darkMode
                    ? "bg-zinc-100 text-zinc-900"
                    : "bg-zinc-900 text-white"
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
                  fullName.slice(0, 2).toUpperCase()
                )}
              </div>
              <div>
                <h1 className="text-base font-semibold tracking-tight">
                  {fullName}
                </h1>
                <p
                  className={cn(
                    "font-mono text-xs",
                    darkMode ? "text-zinc-400" : "text-zinc-500"
                  )}
                >
                  {handle}
                  {location ? ` · ${location}` : ""}
                  {showMrr && formattedMrr ? ` · ${formattedMrr}` : ""}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              aria-label="Toggle theme"
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-md border transition-colors",
                darkMode
                  ? "border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
                  : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100"
              )}
            >
              {darkMode ? (
                <Moon className="h-3.5 w-3.5" />
              ) : (
                <Sun className="h-3.5 w-3.5" />
              )}
            </button>
          </div>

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

          {socialLinks.length > 0 && (
            <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
              {socialLinks.map((link, idx) => {
                const Icon = getSocialIcon(link.platform);
                const href = link.url || "#";
                return (
                  <a
                    key={link._id || `${link.platform}-${idx}`}
                    href={href}
                    target={href.startsWith("http") ? "_blank" : undefined}
                    rel={href.startsWith("http") ? "noreferrer" : undefined}
                    onClick={() => onTrackClick?.(null, link.platform)}
                    className={cn(
                      "inline-flex items-center gap-1.5 transition-colors",
                      darkMode
                        ? "text-zinc-400 hover:text-zinc-100"
                        : "text-zinc-500 hover:text-zinc-900"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{link.platform}</span>
                  </a>
                );
              })}
            </div>
          )}
        </motion.header>

        {/* Selected Projects */}
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.08, ease: "easeOut" }}
          className="flex flex-col gap-3"
        >
          <h2
            className={cn(
              "font-mono text-[11px] uppercase tracking-wider",
              darkMode ? "text-zinc-500" : "text-zinc-400"
            )}
          >
            Selected Work
          </h2>
          {projects.length === 0 ? (
            <p className="text-xs text-zinc-500">No projects published yet.</p>
          ) : (
            <div
              className={cn(
                "divide-y border-y",
                darkMode
                  ? "divide-zinc-800/80 border-zinc-800/80"
                  : "divide-zinc-200/80 border-zinc-200/80"
              )}
            >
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
                  <div
                    key={id}
                    onClick={() => {
                      if (!hasUrl || !href) return;
                      onTrackClick?.(id);
                      window.open(href, "_blank", "noopener,noreferrer");
                    }}
                    className={cn(
                      "group flex items-center justify-between gap-4 py-3.5 transition-opacity",
                      hasUrl ? "cursor-pointer hover:opacity-85" : "cursor-default"
                    )}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-sm font-medium">
                        <span>{proj.title}</span>
                        {hasUrl && (
                          <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        )}
                      </div>
                      <p
                        className={cn(
                          "truncate text-xs",
                          darkMode ? "text-zinc-400" : "text-zinc-500"
                        )}
                      >
                        {proj.description}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          onToggleUpvote?.(id);
                        }}
                        className={cn(
                          "inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[11px] font-medium transition-colors",
                          isUpvoted
                            ? darkMode
                              ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-400"
                              : "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : darkMode
                              ? "border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                              : "border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-100"
                        )}
                      >
                        <ThumbsUp
                          className={cn(
                            "h-2.5 w-2.5",
                            isUpvoted && "fill-current"
                          )}
                        />
                        <span className="tabular-nums">{formatCompactCount(proj.upvotes || 0)}</span>
                      </button>
                      {hasUrl && (
                        <span
                          className={cn(
                            "font-mono text-xs tabular-nums",
                            darkMode ? "text-zinc-500" : "text-zinc-400"
                          )}
                        >
                          {formatCompactCount(proj.clicks || 0)} visits
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </motion.section>

        {/* Experience */}
        {experience.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.14, ease: "easeOut" }}
            className="flex flex-col gap-3"
          >
            <h2
              className={cn(
                "font-mono text-[11px] uppercase tracking-wider",
                darkMode ? "text-zinc-500" : "text-zinc-400"
              )}
            >
              Experience
            </h2>
            <div className="flex flex-col gap-3">
              {experience.map((exp, idx) => (
                <div
                  key={`${exp.company}-${idx}`}
                  className="flex flex-col justify-between gap-0.5 sm:flex-row sm:items-center"
                >
                  <div className="text-sm">
                    <span className="font-medium">{exp.role}</span>
                    <span
                      className={cn(
                        "mx-1.5",
                        darkMode ? "text-zinc-600" : "text-zinc-300"
                      )}
                    >
                      /
                    </span>
                    <span
                      className={darkMode ? "text-zinc-400" : "text-zinc-600"}
                    >
                      {exp.company}
                    </span>
                  </div>
                  <span
                    className={cn(
                      "font-mono text-xs tabular-nums",
                      darkMode ? "text-zinc-500" : "text-zinc-400"
                    )}
                  >
                    {exp.period}
                  </span>
                </div>
              ))}
            </div>
          </motion.section>
        )}

        {/* Stack */}
        {skills.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.2, ease: "easeOut" }}
            className="flex flex-col gap-3"
          >
            <h2
              className={cn(
                "font-mono text-[11px] uppercase tracking-wider",
                darkMode ? "text-zinc-500" : "text-zinc-400"
              )}
            >
              Stack
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {skills.map((item) => (
                <span
                  key={item}
                  className={cn(
                    "rounded-md border px-2.5 py-1 text-xs font-medium",
                    darkMode
                      ? "border-zinc-800 bg-zinc-900 text-zinc-300"
                      : "border-zinc-200 bg-white text-zinc-700"
                  )}
                >
                  {item}
                </span>
              ))}
            </div>
          </motion.section>
        )}

        {/* GitHub */}
        {profile?.preferences?.showGithub !== false && (
          <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.24, ease: "easeOut" }}
            className="flex flex-col gap-3"
          >
            <h2
              className={cn(
                "font-mono text-[11px] uppercase tracking-wider",
                darkMode ? "text-zinc-500" : "text-zinc-400"
              )}
            >
              Github
            </h2>
            <GithubCard darkMode={darkMode} profile={profile} />
          </motion.section>
        )}

        {/* Minimal Footer */}
        <footer
          className={cn(
            "flex items-center justify-between border-t pt-6 font-mono text-[11px]",
            darkMode
              ? "border-zinc-800/80 text-zinc-500"
              : "border-zinc-200/80 text-zinc-400"
          )}
        >
          <span>{fullName}</span>
          <span>Available for select projects</span>
        </footer>
      </main>
    </div>
  );
}
