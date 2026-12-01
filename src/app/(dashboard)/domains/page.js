"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useSession } from "next-auth/react";
import { Card } from "@/components/ui/card";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";

const subscribeNoop = () => () => {};
const getOriginSnapshot = () =>
  typeof window !== "undefined" ? window.location.origin : "";
const getServerOriginSnapshot = () =>
  process.env.NEXT_PUBLIC_APP_URL || "";

export default function DomainsPage() {
  const { data: session } = useSession();
  const origin = useSyncExternalStore(
    subscribeNoop,
    getOriginSnapshot,
    getServerOriginSnapshot
  );

  const [username, setUsername] = useState("");
  const [copiedKey, setCopiedKey] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/profile", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.user?.username) {
          setUsername(data.user.username);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const resolvedUsername = username || session?.user?.username || "username";
  const cleanHost = (origin || "")
    .replace(/^https?:\/\//i, "")
    .replace(/\/$/, "");
  const displayUrl = cleanHost
    ? `${cleanHost}/${resolvedUsername}`
    : resolvedUsername;

  const copyText = (key, value) => {
    navigator.clipboard?.writeText(value);
    setCopiedKey(key);
    toast.success("Copied to clipboard.");
    setTimeout(() => setCopiedKey(null), 1600);
  };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-zinc-100 sm:text-[22px]">
          Domains
        </h1>
        <p className="text-sm text-zinc-400">
          Connect your custom domain directly to your portfolio URL using a single CNAME record.
        </p>
      </div>

   

      {/* Single CNAME Record Instructions */}
      <Card className="flex flex-col gap-4 rounded-xl border-zinc-800 bg-zinc-900/70 p-4 shadow-2xs sm:p-5">
        <div>
          <h2 className="text-sm font-semibold text-zinc-100">
            Connect Your Domain (1 Record)
          </h2>
          <p className="mt-0.5 text-xs text-zinc-400">
            Open your domain&apos;s DNS settings (Cloudflare, Namecheap, GoDaddy, Porkbun, etc.) and add this single record — no IP address needed:
          </p>
        </div>

        {/* Mobile Stacked Record */}
        <div className="divide-y divide-zinc-800/80 rounded-md border border-zinc-800 bg-zinc-950/60 text-xs sm:hidden">
          <div className="flex items-center justify-between px-3.5 py-2.5">
            <span className="font-medium text-zinc-400">Type</span>
            <span className="font-mono font-semibold text-emerald-400">
              CNAME
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
            <span className="font-medium text-zinc-400">Name / Host</span>
            <div className="flex items-center gap-2 font-mono text-zinc-200">
              <span>@</span>
              <button
                type="button"
                onClick={() => copyText("host", "@")}
                className="rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
                aria-label="Copy host"
              >
                {copiedKey === "host" ? (
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>
          <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
            <span className="shrink-0 font-medium text-zinc-400">
              Value / Target
            </span>
            <div className="flex min-w-0 items-center gap-2 font-mono text-zinc-200">
              <span className="truncate">{displayUrl}</span>
              <button
                type="button"
                onClick={() => copyText("target", displayUrl)}
                className="shrink-0 rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
                aria-label="Copy target"
              >
                {copiedKey === "target" ? (
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>
          <div className="flex items-center justify-between px-3.5 py-2.5">
            <span className="font-medium text-zinc-400">TTL</span>
            <span className="text-zinc-300">Auto</span>
          </div>
        </div>

        {/* Desktop Single Record Table */}
        <div className="hidden overflow-x-auto rounded-md border border-zinc-800 sm:block">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-800 bg-zinc-950 text-zinc-400">
              <tr>
                <th className="px-3.5 py-2.5 font-medium">Type</th>
                <th className="px-3.5 py-2.5 font-medium">Name / Host</th>
                <th className="px-3.5 py-2.5 font-medium">Value / Target</th>
                <th className="px-3.5 py-2.5 font-medium">TTL</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/80 bg-zinc-900/70 font-mono text-zinc-200">
              <tr>
                <td className="px-3.5 py-3 font-semibold text-emerald-400">
                  CNAME
                </td>
                <td className="px-3.5 py-3">
                  <div className="flex items-center gap-2">
                    <span>@</span>
                    <button
                      type="button"
                      onClick={() => copyText("host", "@")}
                      className="text-zinc-400 hover:text-zinc-200"
                      aria-label="Copy host"
                    >
                      {copiedKey === "host" ? (
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </td>
                <td className="px-3.5 py-3">
                  <div className="flex items-center gap-2">
                    <span>{displayUrl}</span>
                    <button
                      type="button"
                      onClick={() => copyText("target", displayUrl)}
                      className="text-zinc-400 hover:text-zinc-200"
                      aria-label="Copy target"
                    >
                      {copiedKey === "target" ? (
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </td>
                <td className="px-3.5 py-3 font-sans text-zinc-400">Auto</td>
              </tr>
            </tbody>
          </table>
        </div>

        <ol className="flex flex-col gap-1.5 text-xs text-zinc-400">
          <li>
            1. Open your domain registrar&apos;s <strong>DNS</strong> settings.
          </li>
          <li>
            2. Add{" "}
            <code className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[11px] text-zinc-200">
              CNAME @ {displayUrl}
            </code>{" "}
            and save.
          </li>
        </ol>
      </Card>
    </div>
  );
}
