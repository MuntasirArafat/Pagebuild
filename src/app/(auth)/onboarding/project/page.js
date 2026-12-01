"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Globe, Layers } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function OnboardingProjectPage() {
  const router = useRouter();
  const { update } = useSession();

  const [kind, setKind] = useState("url");
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [skipping, setSkipping] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving || skipping) return;
    if (!title.trim()) {
      setError("Project title is required (or click Skip for now).");
      return;
    }

    setError("");
    setSaving(true);
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind,
          title: title.trim(),
          url: kind === "url" ? url.trim() : "",
          description: description.trim(),
          completeOnboarding: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to create project.");
        setSaving(false);
        return;
      }

      await update({});
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setSaving(false);
    }
  };

  const handleSkip = async () => {
    if (saving || skipping) return;
    setError("");
    setSkipping(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skipOnboarding: true }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Unable to skip right now.");
        setSkipping(false);
        return;
      }

      await update({});
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setSkipping(false);
    }
  };

  return (
    <div className="dark flex min-h-screen flex-col items-center justify-center bg-[#09090B] px-4 py-12 text-zinc-100">
      <Card className="w-full max-w-[440px] rounded-xl border-zinc-800 bg-zinc-900/70 p-7 shadow-2xs">
        <div className="mb-6 text-center">
          <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            Step 3 of 3
          </p>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-100">
            Add your first project
          </h1>
          <p className="mt-1 text-xs text-zinc-400">
            Showcase what you&apos;ve built so visitors can explore your work
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setKind("url")}
              className={`flex items-center justify-center gap-1.5 rounded-md border px-3 py-2 text-xs font-medium transition ${
                kind === "url"
                  ? "border-indigo-500/60 bg-indigo-500/15 text-indigo-300"
                  : "border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
              }`}
            >
              <Globe className="h-3.5 w-3.5" />
              URL Project
            </button>
            <button
              type="button"
              onClick={() => setKind("normal")}
              className={`flex items-center justify-center gap-1.5 rounded-md border px-3 py-2 text-xs font-medium transition ${
                kind === "normal"
                  ? "border-indigo-500/60 bg-indigo-500/15 text-indigo-300"
                  : "border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              Normal Project
            </button>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="title" className="text-xs font-medium text-zinc-300">
              Project Title
            </Label>
            <Input
              id="title"
              type="text"
              placeholder="e.g. Pagebuild Analytics"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-9 border-zinc-800 bg-zinc-950 text-sm text-zinc-100 placeholder:text-zinc-500 focus-visible:ring-zinc-700"
            />
          </div>

          {kind === "url" && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="url" className="text-xs font-medium text-zinc-300">
                Project URL
              </Label>
              <Input
                id="url"
                type="url"
                placeholder="https://example.com"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="h-9 border-zinc-800 bg-zinc-950 text-sm text-zinc-100 placeholder:text-zinc-500 focus-visible:ring-zinc-700"
              />
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="description"
              className="text-xs font-medium text-zinc-300"
            >
              Short Description
            </Label>
            <textarea
              id="description"
              rows={3}
              placeholder="Briefly describe what it does..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full resize-none rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-700 focus:outline-none focus:ring-1 focus:ring-zinc-700"
            />
          </div>

          {error && <p className="text-xs text-rose-400">{error}</p>}

          <div className="mt-1 flex flex-col gap-2">
            <Button
              type="submit"
              disabled={saving || skipping}
              className="h-9 w-full bg-white text-xs font-semibold text-zinc-950 hover:bg-zinc-200 disabled:opacity-40"
            >
              {saving ? "Saving..." : "Save & go to dashboard"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={saving || skipping}
              onClick={handleSkip}
              className="h-8 w-full text-xs font-medium text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-200"
            >
              {skipping ? "Skipping..." : "Skip for now"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
