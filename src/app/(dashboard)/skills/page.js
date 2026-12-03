"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Check, Plus, Code2 } from "lucide-react";
import { toast } from "sonner";
import { FaAws, FaJava } from "react-icons/fa6";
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

const POPULAR_SKILLS = [
  { name: "Next.js", Icon: SiNextdotjs, color: "#09090B" },
  { name: "React", Icon: SiReact, color: "#0EA5E9" },
  { name: "JavaScript", Icon: SiJavascript, color: "#EAB308" },
  { name: "TypeScript", Icon: SiTypescript, color: "#3178C6" },
  { name: "Tailwind CSS", Icon: SiTailwindcss, color: "#06B6D4" },
  { name: "Swift / iOS", Icon: SiSwift, color: "#F05138" },
  { name: "Node.js", Icon: SiNodedotjs, color: "#16A34A" },
  { name: "Python", Icon: SiPython, color: "#3776AB" },
  { name: "C++", Icon: SiCplusplus, color: "#00599C" },
  { name: "C", Icon: SiC, color: "#283593" },
  { name: "Laravel", Icon: SiLaravel, color: "#FF2D20" },
  { name: "PHP", Icon: SiPhp, color: "#777BB4" },
  { name: "Java", Icon: FaJava, color: "#EA580C" },
  { name: "Go", Icon: SiGo, color: "#00ADD8" },
  { name: "Rust", Icon: SiRust, color: "#18181B" },
  { name: "Vue.js", Icon: SiVuedotjs, color: "#10B981" },
  { name: "Angular", Icon: SiAngular, color: "#DD0031" },
  { name: "Flutter", Icon: SiFlutter, color: "#02569B" },
  { name: "PostgreSQL", Icon: SiPostgresql, color: "#4169E1" },
  { name: "MySQL", Icon: SiMysql, color: "#4479A1" },
  { name: "MongoDB", Icon: SiMongodb, color: "#16A34A" },
  { name: "Redis", Icon: SiRedis, color: "#DC382D" },
  { name: "Prisma", Icon: SiPrisma, color: "#2D3748" },
  { name: "Docker", Icon: SiDocker, color: "#2496ED" },
  { name: "AWS", Icon: FaAws, color: "#EA580C" },
  { name: "Linux", Icon: SiLinux, color: "#18181B" },
  { name: "Figma", Icon: SiFigma, color: "#F24E1E" },
  { name: "Git", Icon: SiGit, color: "#F05032" },
  { name: "Supabase", Icon: SiSupabase, color: "#10B981" },
  { name: "Vercel", Icon: SiVercel, color: "#09090B" },
  { name: "GraphQL", Icon: SiGraphql, color: "#E10098" },
  { name: "Firebase", Icon: SiFirebase, color: "#F59E0B" },
];

function SkillLogo({ name }) {
  const match = POPULAR_SKILLS.find(
    (s) => s.name.toLowerCase() === name.toLowerCase()
  );
  if (!match) {
    return (
      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] bg-zinc-700 text-white">
        <Code2 className="h-3 w-3" />
      </span>
    );
  }
  const { Icon, color } = match;
  return (
    <span
      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] text-white"
      style={{ backgroundColor: color }}
    >
      <Icon className="h-3 w-3" />
    </span>
  );
}

export default function SkillsPage() {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newSkill, setNewSkill] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/profile")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && Array.isArray(data?.profile?.skills)) {
          setSkills(data.profile.skills);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const persistSkills = async (nextSkills, successMsg = "Skills updated.") => {
    setSkills(nextSkills);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skills: nextSkills }),
      });
      if (!res.ok) {
        toast.error("Failed to save skills.");
        return;
      }
      toast.success(successMsg);
    } catch {
      toast.error("Network error while saving skills.");
    }
  };

  const addSkill = async (e) => {
    e.preventDefault();
    const val = newSkill.trim();
    if (!val || skills.includes(val)) return;
    setNewSkill("");
    await persistSkills([...skills, val], `Added "${val}".`);
  };

  const togglePopularSkill = async (name) => {
    const removing = skills.includes(name);
    const nextSkills = removing
      ? skills.filter((s) => s !== name)
      : [...skills, name];
    await persistSkills(
      nextSkills,
      removing ? `Removed "${name}".` : `Added "${name}".`
    );
  };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-zinc-100 sm:text-[22px]">
          Skills
        </h1>
        <p className="text-sm text-zinc-400">
          Click popular technologies to toggle them or add your own custom skills.
        </p>
      </div>

      <Card className="flex flex-col gap-3 rounded-xl border-zinc-800 bg-zinc-900/70 p-3.5 shadow-2xs sm:p-4">
        <span className="text-xs font-semibold text-zinc-300">
          Popular Skills
        </span>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          {POPULAR_SKILLS.map((item) => {
            const { Icon, color } = item;
            const active = skills.includes(item.name);
            return (
              <button
                key={item.name}
                type="button"
                onClick={() => togglePopularSkill(item.name)}
                className={`inline-flex min-w-0 items-center justify-between gap-2 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-all sm:justify-start ${
                  active
                    ? "border-[#8CFF2F]/40 bg-[#8CFF2F]/15 text-zinc-100"
                    : "border-zinc-800 bg-zinc-900/70 text-zinc-400 hover:bg-zinc-950"
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] text-white"
                    style={{ backgroundColor: color }}
                  >
                    <Icon className="h-3 w-3" />
                  </span>
                  <span className="truncate">{item.name}</span>
                </span>
                {active ? (
                  <Check className="h-3 w-3 shrink-0 text-[#8CFF2F]" />
                ) : (
                  <Plus className="h-3 w-3 shrink-0 text-zinc-400" />
                )}
              </button>
            );
          })}
        </div>

        <form onSubmit={addSkill} className="mt-1 flex flex-col gap-2.5 sm:flex-row">
          <Input
            placeholder="Add a custom skill (e.g. Svelte, Kubernetes, Solidity)"
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}
          />
          <Button
            type="submit"
            className="w-full shrink-0 gap-1.5 bg-[#8CFF2F] font-semibold text-zinc-950 hover:bg-[#7CE822] sm:w-auto"
          >
            <Plus className="h-4 w-4" />
            Add
          </Button>
        </form>
      </Card>

      <Card className="flex flex-col gap-3 rounded-xl border-zinc-800 bg-zinc-900/70 p-4 shadow-2xs sm:p-5">
        <span className="text-xs font-semibold text-zinc-300">
          Your Profile Skills ({skills.length})
        </span>
        <div className="flex flex-wrap gap-2">
          {loading
            ? Array.from({ length: 6 }).map((_, idx) => (
                <Skeleton key={idx} className="h-8 w-24 rounded-md" />
              ))
            : skills.map((skill) => (
            <Badge
              key={skill}
              variant="secondary"
              className="flex max-w-full items-center gap-2 rounded-md border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-xs font-medium text-zinc-200"
            >
              <SkillLogo name={skill} />
              <span className="truncate">{skill}</span>
              <button
                type="button"
                onClick={() =>
                  persistSkills(skills.filter((s) => s !== skill))
                }
                className="ml-0.5 text-zinc-400 hover:text-red-400"
                aria-label={`Remove ${skill}`}
              >
                ×
              </button>
            </Badge>
          ))}
        </div>
      </Card>
    </div>
  );
}
