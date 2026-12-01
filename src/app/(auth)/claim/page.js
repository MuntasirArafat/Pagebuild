"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function ClaimProfileForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { update } = useSession();
  const [username, setUsername] = useState(
    () =>
      (searchParams.get("domain") || "")
        .toLowerCase()
        .replace(/[^a-z0-9-_]/g, "")
  );
  const [status, setStatus] = useState("idle"); // idle | checking | available | taken | error
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const cleaned = username.toLowerCase().replace(/[^a-z0-9-_]/g, "");
  const isTooShort = cleaned.length > 0 && cleaned.length < 3;

  useEffect(() => {
    if (!cleaned || cleaned.length < 3) {
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setStatus("checking");
      try {
        const res = await fetch(
          `/api/claim?username=${encodeURIComponent(cleaned)}`
        );
        const data = await res.json();
        if (cancelled) return;

        if (data.available) {
          setStatus("available");
          setMessage("Username is available.");
        } else {
          setStatus("taken");
          setMessage(data.reason || `pagebuild.me/${cleaned} is already taken.`);
        }
      } catch {
        if (!cancelled) {
          setStatus("error");
          setMessage("Unable to check availability.");
        }
      }
    }, 280);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [cleaned]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status !== "available" || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: cleaned }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("taken");
        setMessage(data.error || "Failed to claim username.");
        setSubmitting(false);
        return;
      }

      await update();
      router.push(data.nextStep || "/onboarding");
      router.refresh();
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
      setSubmitting(false);
    }
  };

  const isAvailable = status === "available";
  const hasError = isTooShort || status === "taken" || status === "error";

  return (
    <div className="dark flex min-h-screen flex-col items-center justify-center bg-[#09090B] px-4 py-12 text-zinc-100">
      <div className="flex w-full max-w-[400px] flex-col items-center gap-6">
        <Link href="/" className="flex items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand-logo.png"
            alt="pagebuild"
            className="h-8 w-auto object-contain"
          />
        </Link>
        <Card className="w-full rounded-xl border-zinc-800 bg-zinc-900/70 p-7 shadow-2xs">
        <div className="mb-6 text-center">
          <h1 className="text-xl font-semibold tracking-tight text-zinc-100">
            Claim your link
          </h1>
          <p className="mt-1 text-xs text-zinc-400">
            Check if your username is available
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="username"
              className="text-xs font-medium text-zinc-300"
            >
              Username
            </Label>
            <div
              className={`flex items-center rounded-md border bg-zinc-950 pl-3 pr-3 focus-within:ring-1 ${
                hasError
                  ? "border-rose-500/60 focus-within:ring-rose-500/40"
                  : isAvailable
                    ? "border-emerald-500/50 focus-within:ring-emerald-500/30"
                    : "border-zinc-800 focus-within:ring-zinc-700"
              }`}
            >
              <span className="shrink-0 text-xs font-medium text-zinc-500">
                pagebuild.me/
              </span>
              <Input
                id="username"
                type="text"
                placeholder="yourname"
                value={username}
                onChange={(e) => {
                  const val = e.target.value;
                  setUsername(val);
                  const nextCleaned = val
                    .toLowerCase()
                    .replace(/[^a-z0-9-_]/g, "");
                  if (nextCleaned.length < 3) {
                    setStatus("idle");
                    setMessage("");
                  }
                }}
                required
                className="h-9 border-0 bg-transparent px-1 text-sm text-zinc-100 placeholder:text-zinc-500 focus-visible:ring-0"
              />
              {status === "checking" && (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin text-zinc-400" />
              )}
              {isAvailable && (
                <CheckCircle2
                  aria-label="Username available"
                  className="h-4 w-4 shrink-0 text-emerald-400"
                />
              )}
            </div>

            {isAvailable && (
              <p className="text-xs font-medium text-emerald-400">
                {message}
              </p>
            )}

            {isTooShort && (
              <p className="text-xs text-rose-400">
                Use at least 3 characters (letters, numbers, - or _).
              </p>
            )}

            {(status === "taken" || status === "error") && message && (
              <p className="text-xs text-rose-400">{message}</p>
            )}
          </div>

          <Button
            type="submit"
            disabled={!isAvailable || submitting}
            className="h-9 w-full bg-white text-xs font-semibold text-zinc-950 hover:bg-zinc-200 disabled:opacity-40"
          >
            {submitting ? "Claiming..." : "Claim username"}
          </Button>
        </form>
        </Card>
      </div>
    </div>
  );
}

export default function ClaimProfilePage() {
  return (
    <Suspense fallback={null}>
      <ClaimProfileForm />
    </Suspense>
  );
}
