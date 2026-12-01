"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff } from "lucide-react";
import { FaGithub } from "react-icons/fa6";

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

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const desiredDomain = (searchParams.get("domain") || "")
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, "");
  const claimTarget = desiredDomain
    ? `/claim?domain=${encodeURIComponent(desiredDomain)}`
    : "/claim";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not create account.");
        setLoading(false);
        return;
      }

      const loginRes = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (loginRes?.error) {
        setError("Account created, but automatic sign-in failed. Please log in.");
        setLoading(false);
        return;
      }

      router.push(claimTarget);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="dark flex min-h-screen w-full flex-col items-center justify-center bg-[#09090B] px-4 py-12 text-zinc-100">
      <div className="flex w-full max-w-[380px] flex-col items-center gap-6">
        <PagebuildBrand />

        <Card className="w-full rounded-xl border-zinc-800 bg-zinc-900/70 p-7 shadow-2xs">
          <div className="mb-6 text-center">
            <h1 className="text-xl font-semibold tracking-tight text-zinc-100">
              Create your account
            </h1>
            <p className="mt-1 text-xs text-zinc-400">
              Start building your developer portfolio
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="name"
                className="text-xs font-medium text-zinc-300"
              >
                Full Name
              </Label>
              <Input
                id="name"
                type="text"
                placeholder="Emanuele Di Pietro"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="h-9 rounded-md border-zinc-800 bg-zinc-950 text-sm text-zinc-100 placeholder:text-zinc-500"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="email"
                className="text-xs font-medium text-zinc-300"
              >
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-9 rounded-md border-zinc-800 bg-zinc-950 text-sm text-zinc-100 placeholder:text-zinc-500"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="password"
                className="text-xs font-medium text-zinc-300"
              >
                Password
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  className="h-9 rounded-md border-zinc-800 bg-zinc-950 pr-9 text-sm text-zinc-100 placeholder:text-zinc-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 transition-colors hover:text-zinc-200"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-xs font-medium text-rose-400">{error}</p>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="mt-1 h-9 w-full rounded-md bg-white text-xs font-semibold text-zinc-950 hover:bg-zinc-200 disabled:opacity-50"
            >
              {loading ? "Creating account..." : "Create account"}
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-zinc-800" />
            <span className="text-[11px] text-zinc-500">or continue with</span>
            <span className="h-px flex-1 bg-zinc-800" />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <Button
              type="button"
              variant="outline"
              onClick={() => signIn("google", { callbackUrl: claimTarget })}
              className="h-9 gap-2 rounded-md border-zinc-800 bg-zinc-950 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
            >
              <GoogleIcon />
              <span>Google</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => signIn("github", { callbackUrl: claimTarget })}
              className="h-9 gap-2 rounded-md border-zinc-800 bg-zinc-950 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
            >
              <FaGithub className="h-4 w-4 text-white" />
              <span>GitHub</span>
            </Button>
          </div>

          <p className="mt-5 text-center text-xs text-zinc-400">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-zinc-100 hover:underline"
            >
              Sign in
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={null}>
      <SignupForm />
    </Suspense>
  );
}
