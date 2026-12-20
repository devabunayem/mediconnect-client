"use client";

import { AnimatePresence, motion } from "framer-motion";
import { LogOut, Menu, Search, User as UserIcon, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { CobaltField } from "@/components/CobaltField";
import { MediConnectWhiteLogo } from "@/components/SiteHeader";
import { cn } from "@/lib/utils";
import type { AuthUser } from "@/types/auth";

export interface DashboardNavItem {
  id: string;
  label: string;
  icon: ReactNode;
  badge?: number | string;
}

export interface DashboardShellProps {
  roleLabel: string;
  title: string;
  subtitle?: string;
  user: AuthUser;
  navItems: DashboardNavItem[];
  activeTab: string;
  onTabChange: (id: string) => void;
  onLogout: () => void;
  /** Optional integrated search engine right inside the Cobalt workspace bar. */
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  /** Optional right-side header action buttons (e.g. Browse Doctors, Ask AI). */
  headerActions?: ReactNode;
  children: ReactNode;
}

export function DashboardShell({
  roleLabel,
  title,
  subtitle,
  user,
  navItems,
  activeTab,
  onTabChange,
  onLogout,
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search appointments, doctors, payments...",
  headerActions,
  children,
}: DashboardShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [drawerOpen]);

  const renderSidebarBody = (scope: "desktop" | "mobile") => (
    <div className="flex h-full flex-col">
      {/* Brand Header (mobile drawer only) */}
      {scope === "mobile" && (
        <div className="flex items-center justify-between border-b border-[#EFEFEB] px-4 py-3.5 dark:border-slate-800">
          <Link
            href="/"
            onClick={() => setDrawerOpen(false)}
            className="flex items-center gap-2.5"
          >
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#1256D8] [&>svg]:h-5 [&>svg]:w-5">
              <MediConnectWhiteLogo />
            </span>
            <span className="font-sans text-sm font-semibold text-[#0D0D0D] dark:text-white">
              MediConnect
            </span>
          </Link>
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setDrawerOpen(false)}
            className="grid h-8 w-8 place-items-center rounded-full border border-[#E6E6E3] bg-[#FAF9F7] text-[#0D0D0D] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Navigation */}
      <nav aria-label="Dashboard navigation" className="flex-1 space-y-1 p-3">
        {navItems.map((item) => {
          const active = item.id === activeTab;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onTabChange(item.id);
                setDrawerOpen(false);
              }}
              className={cn(
                "relative z-10 flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-left text-[13px] font-medium transition-colors",
                active
                  ? "text-[#1256D8] dark:text-white"
                  : "text-[#4A4B47] hover:bg-[#FAF9F7] hover:text-[#0D0D0D] dark:text-slate-300 dark:hover:bg-slate-800/70"
              )}
            >
              {active && (
                <motion.span
                  layoutId={`dash-nav-pill-${scope}`}
                  transition={{ type: "spring", stiffness: 440, damping: 32 }}
                  className="absolute inset-0 -z-10 rounded-xl bg-[#EDF2FC] dark:bg-blue-950/60"
                />
              )}
              <span className="flex min-w-0 items-center gap-2.5">
                <span
                  className={cn(
                    "shrink-0 [&>svg]:h-4 [&>svg]:w-4",
                    active ? "text-[#1256D8]" : "text-[#7A7B75]"
                  )}
                >
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge !== undefined && item.badge !== 0 && (
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-semibold tabular-nums",
                    active
                      ? "bg-[#1256D8] text-white"
                      : "bg-[#F3F3F0] text-[#5F605B] dark:bg-slate-800 dark:text-slate-300"
                  )}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom User Card */}
      <div className="border-t border-[#EFEFEB] p-3 dark:border-slate-800">
        <div className="flex items-center gap-2.5 rounded-xl bg-[#FAF9F7] p-2.5 dark:bg-slate-800/70">
          {user.profileImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.profileImage}
              alt={user.name}
              className="h-9 w-9 shrink-0 rounded-full bg-[#1256D8] object-cover object-top"
            />
          ) : (
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#1256D8] text-xs font-semibold text-white">
              {user.name.slice(0, 2).toUpperCase()}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-[#0D0D0D] dark:text-white">
              {user.name}
            </p>
            <p className="truncate text-[11px] capitalize text-[#61625E] dark:text-slate-400">
              {user.role}
            </p>
          </div>
        </div>

        <div className="mt-2 grid grid-cols-2 gap-1.5">
          <Link
            href="/profile"
            onClick={() => setDrawerOpen(false)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E6E6E3] bg-white px-2.5 py-2 text-[11.5px] font-medium text-[#0D0D0D] transition hover:border-[#1256D8] hover:text-[#1256D8] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <UserIcon className="h-3.5 w-3.5" />
            Profile
          </Link>
          <button
            type="button"
            onClick={() => {
              setDrawerOpen(false);
              onLogout();
            }}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E6E6E3] bg-white px-2.5 py-2 text-[11.5px] font-medium text-rose-600 transition hover:border-rose-200 hover:bg-rose-50 dark:border-slate-700 dark:bg-slate-900"
          >
            <LogOut className="h-3.5 w-3.5" />
            Log out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-1 flex-col bg-[#FAF9F7] dark:bg-[#0B0D12]">
      {/* Compact Signature Cobalt Top Strip */}
      <header className="relative isolate overflow-hidden bg-[#1256D8] text-white">
        <CobaltField className="pointer-events-none absolute inset-0 z-0 h-full w-full" />
        <div className="relative z-10 mx-auto max-w-[1360px] px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3">
            {/* Left: Mobile menu + Brand + Title */}
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                aria-label="Open dashboard menu"
                onClick={() => setDrawerOpen(true)}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/25 bg-white/15 text-white backdrop-blur-md transition hover:bg-white/25 lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>

              <Link
                href="/"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/15 backdrop-blur-md transition hover:bg-white/25 [&>svg]:h-5 [&>svg]:w-5"
                aria-label="Back to MediConnect home"
              >
                <MediConnectWhiteLogo />
              </Link>

              <div className="min-w-0">
                <p className="truncate text-[11px] font-medium text-white/75">
                  {roleLabel}
                </p>
                <h1 className="truncate font-sans text-base font-semibold tracking-[-0.02em] text-white sm:text-lg">
                  {title}
                </h1>
              </div>
            </div>

            {/* Center: Integrated Search Engine (desktop inline) */}
            {onSearchChange && (
              <div className="hidden max-w-md flex-1 items-center gap-2 rounded-full border border-white/25 bg-white/15 px-4 py-2 backdrop-blur-md transition focus-within:bg-white/25 md:flex">
                <Search className="h-4 w-4 shrink-0 text-white/80" />
                <input
                  type="text"
                  value={searchValue ?? ""}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="w-full min-w-0 bg-transparent text-xs font-medium text-white placeholder:text-white/70 outline-none"
                />
                {searchValue && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => onSearchChange("")}
                    className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-white/25 text-white hover:bg-white/40"
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                )}
              </div>
            )}

            {/* Right: Quick Actions */}
            {headerActions && (
              <div className="flex shrink-0 items-center gap-2">
                {headerActions}
              </div>
            )}
          </div>

          {/* Mobile Search Row */}
          {onSearchChange && (
            <div className="mt-3 flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3.5 py-2 backdrop-blur-md md:hidden">
              <Search className="h-3.5 w-3.5 shrink-0 text-white/80" />
              <input
                type="text"
                value={searchValue ?? ""}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full min-w-0 bg-transparent text-xs font-medium text-white placeholder:text-white/70 outline-none"
              />
              {searchValue && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => onSearchChange("")}
                  className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-white/25 text-white"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              )}
            </div>
          )}

          {subtitle && (
            <p className="mt-2 hidden text-xs text-white/75 sm:block">
              {subtitle}
            </p>
          )}
        </div>
      </header>

      {/* Main Double-Border Workspace: Left Sidebar + Right Control Panel */}
      <div className="mx-auto flex w-full max-w-[1360px] flex-1 px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
        <div className="mc-bento-shell flex w-full flex-1 gap-2">
          {/* Desktop Fixed Left Sidebar */}
          <aside className="mc-bento-card hidden w-[248px] shrink-0 overflow-hidden lg:flex lg:flex-col">
            <div className="sticky top-4 flex h-full flex-col">
              {renderSidebarBody("desktop")}
            </div>
          </aside>

          {/* Right Main Content Workspace */}
          <main className="mc-bento-card min-w-0 flex-1 p-4 sm:p-6">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>

      {/* Portaled Mobile Slide-Over Drawer */}
      {drawerOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Dashboard navigation"
          >
            <div
              className="fixed inset-0 bg-[#080F20]/45 backdrop-blur-xs"
              onClick={() => setDrawerOpen(false)}
            />
            <aside className="relative z-10 h-full w-[min(290px,84vw)] bg-[#F3F3F0] p-2 shadow-2xl dark:bg-slate-950">
              <div className="mc-bento-card h-full overflow-hidden">
                {renderSidebarBody("mobile")}
              </div>
            </aside>
          </div>,
          document.body
        )}
    </div>
  );
}

export default DashboardShell;
