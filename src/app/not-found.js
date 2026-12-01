import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="dark flex min-h-screen flex-col items-center justify-center bg-[#09090B] px-4 text-center text-zinc-100">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900/70 p-8 shadow-2xl">
        <span className="inline-block rounded-full border border-zinc-700 bg-zinc-800/80 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-300">
          404 · Not Found
        </span>
        <h1 className="mt-4 text-xl font-bold tracking-tight text-white">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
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
