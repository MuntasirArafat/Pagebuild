"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { ArrowUpRight, GitFork, Star } from "lucide-react";
import { FaGithub } from "react-icons/fa6";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

const MONTHS = [
  "Dec",
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sept",
  "Oct",
  "Nov",
  "Dec",
];

function extractGithubUsername(usernameProp, profile) {
  if (usernameProp && usernameProp.trim()) {
    return usernameProp.trim().replace(/^@/, "");
  }
  if (profile?.githubUsername && profile.githubUsername.trim()) {
    return profile.githubUsername.trim().replace(/^@/, "");
  }
  const ghLink = Array.isArray(profile?.socialLinks)
    ? profile.socialLinks.find((l) =>
        (l.platform || "").toLowerCase().includes("github")
      )
    : null;
  if (!ghLink) return "";
  const raw = (ghLink.url || ghLink.handle || "").trim();
  const match = raw.match(/github\.com\/([^/?#]+)/i);
  if (match?.[1]) return match[1].replace(/^@/, "");
  return raw.replace(/^@/, "").split("/")[0] || "";
}

export function GithubCard({ darkMode = false, username = "", profile = null }) {
  const resolvedUsername = useMemo(
    () => extractGithubUsername(username, profile),
    [username, profile]
  );
  const [fetched, setFetched] = useState({ username: "", data: null });

  useEffect(() => {
    if (!resolvedUsername) return;
    let cancelled = false;
    fetch(`/api/github?username=${encodeURIComponent(resolvedUsername)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled) {
          setFetched({ username: resolvedUsername, data });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFetched({ username: resolvedUsername, data: null });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [resolvedUsername]);

  const ghData =
    resolvedUsername && fetched.username === resolvedUsername
      ? fetched.data
      : null;

  if (profile && profile.preferences?.showGithub === false) {
    return null;
  }
  const loading = Boolean(
    resolvedUsername && fetched.username !== resolvedUsername
  );

  if (!resolvedUsername) {
    return (
      <div
        className={cn(
          "rounded-xl border p-5 text-center text-xs shadow-2xs",
          darkMode
            ? "border-zinc-800 bg-zinc-900 text-zinc-400"
            : "border-zinc-200/90 bg-white text-zinc-500"
        )}
      >
        Connect your GitHub username in Settings or Social Media to show real
        GitHub activity.
      </div>
    );
  }

  const heatmap =
    ghData?.heatmap ||
    Array.from({ length: 38 }, () => Array(7).fill(0));
  const repos = ghData?.repos || [];

  return (
    <div
      className={cn(
        "flex flex-col gap-4 rounded-xl border p-4 shadow-2xs",
        darkMode
          ? "border-zinc-800 bg-zinc-900"
          : "border-zinc-200/90 bg-white"
      )}
    >
      <div
        className={cn(
          "flex items-center justify-between gap-2 text-xs font-medium",
          darkMode ? "text-zinc-200" : "text-zinc-800"
        )}
      >
        <div className="flex items-center gap-2">
          <FaGithub
            className={cn(
              "h-4 w-4",
              darkMode ? "text-white" : "text-zinc-900"
            )}
          />
          <a
            href={`https://github.com/${resolvedUsername}`}
            target="_blank"
            rel="noreferrer"
            className="hover:underline"
          >
            {ghData?.username || resolvedUsername}
          </a>
          <span className="text-zinc-400">
            ·{" "}
            {loading
              ? "Loading..."
              : `${ghData?.totalContributions ?? 0} public contributions`}
          </span>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col gap-3">
          <Skeleton
            className={cn("h-24 w-full rounded-lg", !darkMode && "bg-zinc-200")}
          />
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <Skeleton
                key={idx}
                className={cn(
                  "h-16 w-full rounded-lg",
                  !darkMode && "bg-zinc-200"
                )}
              />
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* Contribution Heatmap */}
      <div className="overflow-x-auto">
        <div className="min-w-[500px]">
          <div className="mb-1.5 flex justify-between pl-7 text-[10px] text-zinc-400">
            {MONTHS.map((m, idx) => (
              <span key={idx}>{m}</span>
            ))}
          </div>
          <div className="flex gap-2">
            <div className="flex flex-col justify-between py-1 text-[10px] text-zinc-400">
              <span>Mon</span>
              <span>Wed</span>
              <span>Fri</span>
            </div>
            <div className="grid flex-1 grid-cols-[repeat(38,minmax(0,1fr))] gap-1">
              {heatmap.map((colArr, col) => (
                <div key={col} className="flex flex-col gap-1">
                  {colArr.map((lvl, row) => (
                    <span
                      key={row}
                      className={cn(
                        "aspect-square w-full rounded-full",
                        lvl === 0 &&
                          (darkMode ? "bg-zinc-800" : "bg-zinc-200/70"),
                        lvl === 1 &&
                          (darkMode ? "bg-indigo-900/70" : "bg-indigo-200"),
                        lvl === 2 && "bg-indigo-400",
                        lvl === 3 && "bg-[#5B5CE6]"
                      )}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div
        className={cn(
          "flex items-center gap-1.5 text-xs",
          darkMode ? "text-zinc-300" : "text-zinc-600"
        )}
      >
        <span>
          {repos.length} top · {ghData?.publicRepos ?? 0} public repositories
        </span>
      </div>

      {repos.length > 0 && (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3">
          {repos.map((repo) => (
            <motion.a
              key={repo.name}
              href={repo.url}
              target="_blank"
              rel="noreferrer"
              whileHover={{ y: -2 }}
              transition={{ duration: 0.15 }}
              className={cn(
                "group flex flex-col justify-between gap-3 rounded-lg border p-3 transition-colors",
                darkMode
                  ? "border-zinc-800 bg-zinc-950/60 hover:border-zinc-700"
                  : "border-zinc-200/80 bg-zinc-50/40 hover:border-zinc-300 hover:bg-white"
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  className={cn(
                    "truncate text-xs font-semibold",
                    darkMode ? "text-zinc-100" : "text-zinc-900"
                  )}
                >
                  {repo.name}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
              <div className="flex items-center justify-between text-[11px] text-zinc-500">
                <span className="flex items-center gap-1.5">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: repo.langColor }}
                  />
                  {repo.lang}
                </span>
                <span className="flex items-center gap-2 tabular-nums">
                  <span className="inline-flex items-center gap-0.5">
                    <Star className="h-3 w-3" />
                    {repo.stars}
                  </span>
                  <span className="inline-flex items-center gap-0.5">
                    <GitFork className="h-3 w-3" />
                    {repo.forks}
                  </span>
                </span>
              </div>
            </motion.a>
          ))}
        </div>
      )}
        </>
      )}
    </div>
  );
}
