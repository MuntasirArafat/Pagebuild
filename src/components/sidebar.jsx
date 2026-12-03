"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  IconBolt,
  IconBoltFilled,
  IconBriefcase,
  IconBriefcaseFilled,
  IconChevronDown,
  IconChevronRight,
  IconFileText,
  IconFileTextFilled,
  IconFolder,
  IconFolderFilled,
  IconGauge,
  IconGaugeFilled,
  IconHelpCircle,
  IconHelpCircleFilled,
  IconLayoutGrid,
  IconLayoutGridFilled,
  IconMail,
  IconMailFilled,
  IconPalette,
  IconPaletteFilled,
  IconRosetteDiscountCheckFilled,
  IconSettings,
  IconSettingsFilled,
  IconStack2,
  IconStack2Filled,
  IconWorld,
  IconWorldFilled,
  IconX,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";

function PagebuildLogo({ collapsed }) {
  if (collapsed) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src="/brand-icon.png"
        alt="pagebuild"
        className="h-6 w-6 shrink-0 rounded-md object-cover shadow-xs"
      />
    );
  }
  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src="/brand-logo.png"
      alt="pagebuild"
      className="h-7 w-auto object-contain"
    />
  );
}

const PORTFOLIO_ITEMS = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: IconGauge,
    activeIcon: IconGaugeFilled,
  },
  {
    href: "/projects",
    label: "Projects",
    icon: IconFolder,
    activeIcon: IconFolderFilled,
  },
  {
    href: "/leads",
    label: "Leads",
    icon: IconMail,
    activeIcon: IconMailFilled,
  },
  {
    href: "/social-media",
    label: "Social Media",
    icon: IconLayoutGrid,
    activeIcon: IconLayoutGridFilled,
  },
];

const EXPERIENCE_SUBITEMS = [
  {
    href: "/skills",
    label: "Skills",
    icon: IconStack2,
    activeIcon: IconStack2Filled,
  },
  {
    href: "/cv",
    label: "CV",
    icon: IconFileText,
    activeIcon: IconFileTextFilled,
  },
];

const BOTTOM_ITEMS = [
  {
    href: "/whats-new",
    label: "What's new",
    icon: IconHelpCircle,
    activeIcon: IconHelpCircleFilled,
  },
];

export function Sidebar({
  collapsed,
  mobileOpen,
  onCloseMobile,
  hasTopBanner = false,
}) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [experienceOpen, setExperienceOpen] = useState(true);

  const userName = session?.user?.name || "Creator";
  const userEmail = session?.user?.email || "";
  const userImage = session?.user?.image || "";
  const initials = userName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleClose = () => {
    if (onCloseMobile) onCloseMobile();
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between border-r border-zinc-800/80 bg-[#0D0D10] select-none">
      {/* Top section */}
      <div className="flex flex-col gap-4 p-3">
        {/* Brand */}
        <div className="flex items-center justify-between px-2 pt-1">
          <Link
            href="/dashboard"
            onClick={handleClose}
            className="flex items-center text-left focus:outline-none"
          >
            <PagebuildLogo collapsed={collapsed} />
          </Link>
          {mobileOpen && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="rounded-md p-1 text-zinc-400 hover:bg-zinc-800 lg:hidden"
              aria-label="Close sidebar"
            >
              <IconX className="h-4 w-4" stroke={1.8} />
            </button>
          )}
        </div>

        {/* Portfolio Data */}
        <div className="flex flex-col gap-0.5">
          {!collapsed && (
            <div className="px-2.5 pb-1 pt-2 text-[11px] font-medium text-zinc-500">
              Portfolio Data
            </div>
          )}

          {PORTFOLIO_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            const Icon = isActive ? item.activeIcon : item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={handleClose}
                title={collapsed ? item.label : undefined}
                className={cn(
                  "flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors",
                  isActive
                    ? "bg-zinc-800/80 text-white"
                    : "text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-100",
                  collapsed && "justify-center px-2"
                )}
              >
                <Icon
                  className="h-4 w-4 shrink-0"
                  stroke={isActive ? undefined : 1.8}
                />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}

          {/* Experience expandable group */}
          <div>
            <button
              type="button"
              onClick={() => setExperienceOpen((prev) => !prev)}
              title={collapsed ? "Experience" : undefined}
              className={cn(
                "flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-[13px] font-medium text-zinc-400 transition-colors hover:bg-zinc-800/40 hover:text-zinc-100",
                (pathname === "/skills" || pathname === "/cv") && "text-zinc-100",
                collapsed && "justify-center px-2"
              )}
            >
              <span className="flex items-center gap-2.5">
                {pathname === "/skills" || pathname === "/cv" ? (
                  <IconBriefcaseFilled className="h-4 w-4 shrink-0" />
                ) : (
                  <IconBriefcase className="h-4 w-4 shrink-0" stroke={1.8} />
                )}
                {!collapsed && <span>Experience</span>}
              </span>
              {!collapsed &&
                (experienceOpen ? (
                  <IconChevronDown className="h-3.5 w-3.5 text-zinc-500" stroke={1.8} />
                ) : (
                  <IconChevronRight className="h-3.5 w-3.5 text-zinc-500" stroke={1.8} />
                ))}
            </button>

            {!collapsed && experienceOpen && (
              <div className="ml-4 mt-0.5 flex flex-col gap-0.5 border-l border-zinc-800 pl-3">
                {EXPERIENCE_SUBITEMS.map((sub) => {
                  const isActive = pathname === sub.href;
                  const SubIcon = isActive ? sub.activeIcon : sub.icon;
                  return (
                    <Link
                      key={sub.href}
                      href={sub.href}
                      onClick={handleClose}
                      className={cn(
                        "flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors",
                        isActive
                          ? "bg-zinc-800/80 text-white"
                          : "text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-100"
                      )}
                    >
                      <SubIcon
                        className="h-3.5 w-3.5 shrink-0"
                        stroke={isActive ? undefined : 1.8}
                      />
                      <span>{sub.label}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Advance */}
        <div className="flex flex-col gap-0.5">
          {!collapsed && (
            <div className="px-2.5 pb-1 pt-1 text-[11px] font-medium text-zinc-500">
              Advance
            </div>
          )}
          <Link
            href="/theme"
            onClick={handleClose}
            title={collapsed ? "Theme" : undefined}
            className={cn(
              "flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors",
              pathname === "/theme" || pathname.startsWith("/theme/")
                ? "bg-zinc-800/80 text-white"
                : "text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-100",
              collapsed && "justify-center px-2"
            )}
          >
            {pathname === "/theme" || pathname.startsWith("/theme/") ? (
              <IconPaletteFilled className="h-4 w-4 shrink-0" />
            ) : (
              <IconPalette className="h-4 w-4 shrink-0" stroke={1.8} />
            )}
            {!collapsed && <span>Theme</span>}
          </Link>
          <Link
            href="/domains"
            onClick={handleClose}
            title={collapsed ? "Domains" : undefined}
            className={cn(
              "flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors",
              pathname === "/domains"
                ? "bg-zinc-800/80 text-white"
                : "text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-100",
              collapsed && "justify-center px-2"
            )}
          >
            {pathname === "/domains" ? (
              <IconWorldFilled className="h-4 w-4 shrink-0" />
            ) : (
              <IconWorld className="h-4 w-4 shrink-0" stroke={1.8} />
            )}
            {!collapsed && <span>Domains</span>}
          </Link>
        </div>
      </div>

      {/* Bottom section */}
      <div className="flex flex-col gap-2.5 border-t border-zinc-800/80 p-3">
        <div className="flex flex-col gap-0.5">
          {BOTTOM_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            const Icon = isActive ? item.activeIcon : item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={handleClose}
                title={collapsed ? item.label : undefined}
                className={cn(
                  "flex items-center justify-between rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition-colors",
                  isActive
                    ? "bg-zinc-800/80 text-white"
                    : "text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-100",
                  collapsed && "justify-center px-2"
                )}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    className="h-4 w-4 shrink-0"
                    stroke={isActive ? undefined : 1.8}
                  />
                  {!collapsed && <span>{item.label}</span>}
                </span>
                {!collapsed && (
                  <span className="rounded-full border border-[#8CFF2F]/30 bg-[#8CFF2F]/15 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-[#8CFF2F]">
                    New
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        {/* Profile footer card linking to /settings */}
        <Link
          href="/settings"
          onClick={handleClose}
          title={collapsed ? "Profile Settings" : undefined}
          className={cn(
            "group flex w-full items-center gap-2.5 rounded border border-zinc-800/90 bg-zinc-900/70 p-2 text-left transition-all hover:border-zinc-700 hover:bg-zinc-800/70",
            pathname === "/settings" && "border-zinc-700 bg-zinc-800/80",
            collapsed && "justify-center border-transparent bg-transparent p-1.5 hover:border-transparent"
          )}
        >
          <div className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded bg-gradient-to-br from-[#8CFF2F]/30 via-zinc-800 to-zinc-900 text-xs font-semibold text-white ring-1 ring-white/10">
            {userImage ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={userImage}
                alt={userName}
                className="h-full w-full object-cover"
              />
            ) : (
              initials
            )}
          </div>
          {!collapsed && (
            <>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-center gap-1">
                  <span className="truncate text-[13px] font-semibold text-zinc-100">
                    {userName}
                  </span>
                  <IconRosetteDiscountCheckFilled className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                </div>
                <span className="mt-0.5 truncate text-[11px] text-zinc-400">
                  {userEmail}
                </span>
              </div>
              {pathname === "/settings" ? (
                <IconSettingsFilled className="h-3.5 w-3.5 shrink-0 text-zinc-200" />
              ) : (
                <IconSettings className="h-3.5 w-3.5 shrink-0 text-zinc-500 transition-colors group-hover:text-zinc-300" stroke={1.8} />
              )}
            </>
          )}
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar (fixed/sticky to viewport) */}
      <aside
        className={cn(
          "sticky hidden shrink-0 transition-all duration-200 lg:block",
          hasTopBanner ? "top-9 h-[calc(100vh-36px)]" : "top-0 h-screen",
          collapsed ? "w-[64px]" : "w-[228px]"
        )}
      >
        {navContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-[240px] max-w-[80vw] shadow-xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
