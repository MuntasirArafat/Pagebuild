"use client";

import { useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckCircle2, ArrowLeft } from "lucide-react";

function PagebuildBrand() {
  return (
    <Link href="/" className="flex items-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand-logo.png"
        alt="pagebuild"
        className="h-8 w-auto object-contain"
      />
    </Link>
  );
}

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || loading) return;
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to send reset link.");
        setLoading(false);
        return;
      }
      setSent(true);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dark flex min-h-screen w-full flex-col items-center justify-center bg-[#09090B] px-4 py-12 text-zinc-100">
      <div className="flex w-full max-w-[380px] flex-col items-center gap-6">
        <PagebuildBrand />

        <Card className="w-full rounded-xl border-zinc-800 bg-zinc-900/70 p-6 shadow-xs">
          {sent ? (
            <div className="flex flex-col items-center gap-3 py-2 text-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <h1 className="text-lg font-semibold tracking-tight text-zinc-100">
                Check your email
              </h1>
              <p className="text-xs leading-relaxed text-zinc-400">
                If an account exists for{" "}
                <span className="font-medium text-zinc-100">{email}</span>, we
                sent a password reset link.
              </p>
              <Link
                href="/login"
                className="mt-2 inline-flex h-9 w-full items-center justify-center rounded-md bg-white text-xs font-semibold text-zinc-950 hover:bg-zinc-200"
              >
                Back to sign in
              </Link>
            </div>
          ) : (
            <>
              <div className="mb-5 text-center">
                <h1 className="text-lg font-semibold tracking-tight text-zinc-100">
                  Forgot password?
                </h1>
                <p className="mt-1 text-xs text-zinc-400">
                  Enter your email to receive a password reset link
                </p>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="reset-email" className="text-xs font-medium text-zinc-300">
                    Email
                  </Label>
                  <Input
                    id="reset-email"
                    type="email"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                {error && <p className="text-xs text-rose-400">{error}</p>}
                <Button
                  type="submit"
                  disabled={loading}
                  className="h-9 w-full bg-white text-xs font-semibold text-zinc-950 hover:bg-zinc-200 disabled:opacity-40"
                >
                  {loading ? "Sending..." : "Send reset link"}
                </Button>
              </form>

              <div className="mt-5 flex justify-center">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-zinc-100"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Back to sign in</span>
                </Link>
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
