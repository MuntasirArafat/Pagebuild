import Link from "next/link";
import { PagebuildWordmark } from "@/components/jingle-icons";

const LEGAL_LINKS = [
  { href: "/page/privacy", label: "Privacy Policy" },
  { href: "/page/terms", label: "Terms of Service" },
  { href: "/page/refund", label: "Refund Policy" },
];

export function LegalPageLayout({
  title,
  lastUpdated = "November 29, 2026",
  children,
}) {
  return (
    <div className="dark min-h-screen bg-neutral-950 text-neutral-200 antialiased">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-neutral-800/80 bg-neutral-950/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-5">
          <Link href="/">
            <PagebuildWordmark className="h-[30px]" />
          </Link>
          <Link
            href="/login"
            className="rounded-lg bg-white px-4 py-1.5 text-sm font-semibold text-neutral-950 transition hover:bg-neutral-200"
          >
            Log in
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-4xl px-5 py-14 sm:py-20">
        <div className="mb-10 border-b border-neutral-800 pb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            Legal • Last updated {lastUpdated}
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {title}
          </h1>
        </div>

        <article className="space-y-8 text-sm leading-relaxed text-neutral-300 sm:text-base [&_h2]:mb-3 [&_h2]:mt-8 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-white [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
          {children}
        </article>
      </main>

      {/* Minimal Footer */}
      <footer className="border-t border-neutral-800/80 py-8">
        <div className="mx-auto flex max-w-4xl flex-col items-center justify-between gap-4 px-5 text-xs text-neutral-500 sm:flex-row">
          <span>© 2026 Pagebuild. All rights reserved.</span>
          <div className="flex items-center gap-5">
            {LEGAL_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="transition hover:text-neutral-200"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
