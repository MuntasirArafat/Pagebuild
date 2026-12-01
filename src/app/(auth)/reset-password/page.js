"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token || password.length < 6 || loading) return;
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to reset password.");
        setLoading(false);
        return;
      }
      setDone(true);
      setTimeout(() => router.push("/login"), 1600);
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="dark flex min-h-screen w-full flex-col items-center justify-center bg-[#09090B] px-4 py-12 text-zinc-100">
      <div className="flex w-full max-w-[380px] flex-col items-center gap-6">
        <Link href="/" className="flex items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand-logo.png"
            alt="pagebuild"
            className="h-8 w-auto object-contain"
          />
        </Link>
        <Card className="w-full rounded-xl border-zinc-800 bg-zinc-900/70 p-6 shadow-xs">
        {done ? (
          <div className="flex flex-col items-center gap-3 py-2 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <h1 className="text-lg font-semibold text-zinc-100">
              Password updated
            </h1>
            <p className="text-xs text-zinc-400">
              Redirecting you to sign in...
            </p>
          </div>
        ) : (
          <>
            <div className="mb-5 text-center">
              <h1 className="text-lg font-semibold tracking-tight text-zinc-100">
                Set a new password
              </h1>
              <p className="mt-1 text-xs text-zinc-400">
                Choose a strong password (6+ characters)
              </p>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="new-password"
                  className="text-xs font-medium text-zinc-300"
                >
                  New Password
                </Label>
                <div className="relative">
                  <Input
                    id="new-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={6}
                    required
                    className="pr-9"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute inset-y-0 right-2.5 flex items-center text-zinc-400 hover:text-zinc-200"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {error && <p className="text-xs text-rose-400">{error}</p>}

              <Button
                type="submit"
                disabled={loading || !token}
                className="h-9 w-full bg-white text-xs font-semibold text-zinc-950 hover:bg-zinc-200 disabled:opacity-40"
              >
                {loading ? "Updating..." : "Reset password"}
              </Button>

              <Link
                href="/login"
                className="text-center text-xs text-zinc-400 hover:text-zinc-200"
              >
                Back to sign in
              </Link>
            </form>
          </>
        )}
        </Card>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
  );
}
