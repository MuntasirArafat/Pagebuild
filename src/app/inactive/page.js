import { Suspense } from "react";
import Link from "next/link";
import { FaSkull, FaUserPlus } from "react-icons/fa6";

async function InactiveCardContent({ searchParams }) {
  const params = await searchParams;
  const username = params?.username || "user";
  const isNotFound = params?.reason === "not-found";

  if (isNotFound) {
    return (
      <div className="dark flex min-h-screen flex-col items-center justify-center bg-[#09090B] px-4 py-12 text-zinc-100">
        <div className="w-full max-w-md rounded-2xl border border-zinc-800/90 bg-zinc-900/70 p-8 text-center shadow-2xl ring-1 ring-inset ring-white/[0.03]">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-400">
            <FaUserPlus className="h-6 w-6" />
          </div>

          <span className="inline-block rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
            User Not Found · Available
          </span>
          <h1 className="mt-4 text-xl font-bold tracking-tight text-white">
            @{username} is not claimed yet
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            We couldn&apos;t find a Pagebuild user with this handle. Claim it
            now and launch your portfolio in minutes.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={`/signup?domain=${encodeURIComponent(username)}`}
              className="rounded-lg bg-indigo-600 px-5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500"
            >
              Claim Now
            </Link>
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

  return (
    <div className="dark flex min-h-screen flex-col items-center justify-center bg-[#09090B] px-4 py-12 text-zinc-100">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800/90 bg-zinc-900/70 p-8 text-center shadow-2xl ring-1 ring-inset ring-white/[0.03]">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-500/25 bg-rose-500/10 text-rose-400">
          <FaSkull className="h-6 w-6" />
        </div>

        <span className="inline-block rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-rose-400">
          Unavailable
        </span>
        <h1 className="mt-4 text-xl font-bold tracking-tight text-white">
          @{username} is currently offline
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          This Pagebuild portfolio is currently unavailable.
        </p>
        <div className="mt-6 flex justify-center">
          <Link
            href="/"
            className="rounded-lg bg-white px-5 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-zinc-200"
          >
            Back to Pagebuild
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function InactiveProfilePage({ searchParams }) {
  return (
    <Suspense fallback={null}>
      <InactiveCardContent searchParams={searchParams} />
    </Suspense>
  );
}
