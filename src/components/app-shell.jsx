"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  PanelLeft,
  ArrowUpRight,
  Menu,
} from "lucide-react";
import {
  IconLayoutDashboard,
  IconLayoutDashboardFilled,
  IconFolder,
  IconFolderFilled,
  IconPalette,
  IconPaletteFilled,
  IconAward,
  IconAwardFilled,
  IconSettings,
  IconSettingsFilled,
} from "@tabler/icons-react";
import { Sidebar } from "@/components/sidebar";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const MOBILE_NAV_ITEMS = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: IconLayoutDashboard,
    activeIcon: IconLayoutDashboardFilled,
  },
  {
    href: "/projects",
    label: "Projects",
    icon: IconFolder,
    activeIcon: IconFolderFilled,
  },
  {
    href: "/theme",
    label: "Theme",
    icon: IconPalette,
    activeIcon: IconPaletteFilled,
  },
  {
    href: "/skills",
    label: "Skills",
    icon: IconAward,
    activeIcon: IconAwardFilled,
  },
  {
    href: "/settings",
    label: "Settings",
    icon: IconSettings,
    activeIcon: IconSettingsFilled,
  },
];

const ROUTE_TITLES = {
  "/dashboard": "Dashboard",
  "/projects": "Projects",
  "/leads": "Leads",
  "/social-media": "Social Media",
  "/skills": "Skills",
  "/cv": "CV",
  "/theme": "Theme",
  "/whats-new": "What's new",
  "/domains": "Domains",
  "/settings": "Profile Settings",
};

export function AppShell({ children }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [emailVerified, setEmailVerified] = useState(true);
  const [resendingEmail, setResendingEmail] = useState(false);

  const isDashboardRoute = Object.prototype.hasOwnProperty.call(
    ROUTE_TITLES,
    pathname
  );

  useEffect(() => {
    if (!isDashboardRoute) return;
    let cancelled = false;
    fetch("/api/profile", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        if (data.user && typeof data.user.emailVerified === "boolean") {
          setEmailVerified(data.user.emailVerified);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [pathname, isDashboardRoute]);

  const handleResendVerification = async () => {
    if (resendingEmail) return;
    setResendingEmail(true);
    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error || "Could not resend verification email.");
        return;
      }
      if (data.alreadyVerified) {
        setEmailVerified(true);
        toast.success("Your email is already verified.");
      } else {
        toast.success("Verification email sent! Check your inbox.");
      }
    } catch {
      toast.error("Network error while sending verification email.");
    } finally {
      setResendingEmail(false);
    }
  };

  // Public profile page (localhost:3000/{username}) and visual builder render standalone
  if (!isDashboardRoute || pathname === "/theme/builder") {
    return <>{children}</>;
  }

  const pageTitle = ROUTE_TITLES[pathname] || "Dashboard";
  const showVerifyBanner = !emailVerified;
  const showTopBanner = showVerifyBanner;

  return (
    <div className="dark flex min-h-screen w-full flex-col bg-[#09090B] text-zinc-100">
      {/* Fixed Full-Layout Top Alert Bar (Dashboard Only, White Background) */}
      {showTopBanner && (
        <div className="fixed inset-x-0 top-0 z-50 flex min-h-9 w-full flex-wrap items-center justify-center gap-x-3 gap-y-1 border-b border-zinc-200 bg-white px-4 py-1.5 text-center text-xs font-medium text-zinc-950 shadow-2xs">
          <span>
            Verify your email address — check your inbox and click the activation link to activate your account.
          </span>
          <button
            type="button"
            disabled={resendingEmail}
            onClick={handleResendVerification}
            className="inline-flex items-center rounded-md bg-zinc-950 px-3 py-1 text-xs font-semibold text-white transition hover:bg-zinc-800 disabled:opacity-50"
          >
            {resendingEmail ? "Sending..." : "Resend Email"}
          </button>
        </div>
      )}

      <div className={cn("flex min-w-0 flex-1", showTopBanner && "pt-9")}>
        <Sidebar
          collapsed={sidebarCollapsed}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
          hasTopBanner={showTopBanner}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Header Bar */}
          <header
            className={cn(
              "sticky z-20 flex h-13 items-center justify-between border-b border-zinc-800/70 bg-[#09090B]/85 px-4 backdrop-blur-xl lg:px-7",
              showTopBanner ? "top-9" : "top-0"
            )}
          >
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-800/80 hover:text-zinc-100 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setSidebarCollapsed((prev) => !prev)}
              aria-label="Toggle sidebar"
              className="hidden h-7 w-7 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-800/80 hover:text-zinc-100 lg:flex"
            >
              <PanelLeft className="h-4 w-4" />
            </button>

            <span className="h-4 w-px bg-zinc-800" />
            <span className="text-[13px] font-semibold tracking-tight text-zinc-100">
              {pageTitle}
            </span>
          </div>

          <Link
            href={`/${session?.user?.username || "emanuele"}`}
            className="inline-flex h-8 items-center gap-2 rounded-md border border-zinc-800 bg-zinc-900/90 px-3 text-xs font-medium text-zinc-200 shadow-2xs transition-all hover:border-zinc-700 hover:bg-zinc-800 hover:text-white"
          >
            <span>Visit Profile</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400" />
          </Link>
        </header>

        {/* Main Content */}
        <main className="flex-1 px-4 py-6 pb-20 lg:px-7 lg:py-7 lg:pb-8">
          <div className="mx-auto max-w-[1360px]">{children}</div>
        </main>
        </div>
      </div>

      {/* Mobile Bottom Navigation Bar (important items only) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed inset-x-0 bottom-0 z-30 flex h-14 items-center justify-around border-t border-zinc-800/80 bg-[#09090B]/90 px-2 backdrop-blur-xl lg:hidden"
      >
        {MOBILE_NAV_ITEMS.map((item) => {
          const active = pathname === item.href;
          const Icon = active ? item.activeIcon : item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 rounded-md px-2.5 py-1 text-[10px] font-medium transition-colors",
                active
                  ? "text-[#818CF8]"
                  : "text-zinc-400 hover:text-zinc-100"
              )}
            >
              <Icon
                size={18}
                stroke={1.8}
                className={cn(
                  active ? "text-[#818CF8]" : "text-zinc-400"
                )}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
