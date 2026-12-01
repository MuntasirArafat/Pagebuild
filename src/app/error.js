"use client";

import Link from "next/link";

export default function GlobalError({ reset }) {
  return (
    <div className="dark flex min-h-screen flex-col items-center justify-center bg-[#09090B] px-4 text-center text-zinc-100">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900/70 p-8 shadow-2xl">
        <span className="inline-block rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-rose-400">
          Something went wrong
        </span>
        <h1 className="mt-4 text-xl font-bold tracking-tight text-white">
          Unexpected error
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          An unexpected error occurred while loading this page.
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset?.()}
            className="rounded-lg bg-[#5B5CE6] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#4D4ED6]"
          >
            Try again
          </button>
          <Link
            href="/"
            className="rounded-lg border border-zinc-700 bg-zinc-800/70 px-4 py-2 text-xs font-medium text-zinc-200 transition hover:bg-zinc-800"
          >
            Back to Pagebuild
          </Link>
        </div>
      </div>
    </div>
  );
}
