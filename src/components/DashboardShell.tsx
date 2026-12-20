"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Home,
  LogOut,
  Menu,
  Search,
  Sparkles,
  Stethoscope,
  User as UserIcon,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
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
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  headerActions?: ReactNode;
  children: ReactNode;
}

const SITE_LINKS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/doctors", label: "Find doctors", icon: Stethoscope },
  { href: "/ai-assistant", label: "AI assistant", icon: Sparkles },
  { href: "/profile", label: "Profile", icon: UserIcon },
];

export function DashboardShell({
  roleLabel,
  title,
  user,
  navItems,
  activeTab,
  onTabChange,
  onLogout,
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search",
  headerActions,
  children,
}: DashboardShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const activeItem = navItems.find((item) => item.id === activeTab);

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

  const renderSidebarContent = (scope: "desktop" | "mobile") => (
    <div className="flex h-full flex-col bg-white dark:bg-[#11151E]">
      {/* Brand Row */}
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-black/[0.07] px-4 dark:border-white/[0.08]">
        <Link
          href="/"
          onClick={() => setDrawerOpen(false)}
          className="inline-flex items-center gap-2.5"
        >
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#1256D8] [&>svg]:h-4 [&>svg]:w-4">
            <MediConnectWhiteLogo />
          </span>
          <span className="font-sans text-[15px] font-medium tracking-[-0.02em] text-[#0D0D0D] dark:text-white">
            MediConnect
          </span>
        </Link>
        {scope === "mobile" && (
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setDrawerOpen(false)}
            className="grid h-8 w-8 place-items-center rounded-lg text-[#5F605B] transition-colors hover:bg-[#F4F4F1] hover:text-[#0D0D0D] dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        )}
      </div>

      {/* Navigation Sections */}
      <nav
        aria-label="Dashboard navigation"
        className="flex-1 overflow-y-auto px-3 py-4"
      >
        <p className="px-2.5 pb-2 text-[12px] font-normal text-[#7A7B75] dark:text-slate-500">
          {roleLabel}
        </p>
        <div className="space-y-0.5">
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
                  "relative z-10 flex h-9 w-full items-center justify-between gap-2 rounded-lg px-2.5 text-left text-[13.5px] transition-colors",
                  active
                    ? "font-medium text-[#0D0D0D] dark:text-white"
                    : "font-normal text-[#52534E] hover:bg-[#F7F7F5] hover:text-[#0D0D0D] dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-white"
                )}
              >
                {active && (
                  <motion.span
                    layoutId={`dash-nav-active-${scope}`}
                    transition={{ type: "spring", stiffness: 460, damping: 36 }}
                    className="absolute inset-0 -z-10 rounded-lg bg-[#F2F2EE] dark:bg-slate-800"
                  />
                )}
                <span className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={cn(
                      "grid w-4 shrink-0 place-items-center [&>svg]:h-4 [&>svg]:w-4 [&>svg]:[stroke-width:1.5]",
                      active ? "text-[#1256D8]" : "text-[#7A7B75] dark:text-slate-500"
                    )}
                  >
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && item.badge !== 0 && (
                  <span className="shrink-0 font-mono text-[11px] tabular-nums text-[#7A7B75] dark:text-slate-400">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Quiet Site Navigation */}
        <p className="mt-6 px-2.5 pb-2 text-[12px] font-normal text-[#7A7B75] dark:text-slate-500">
          Site
        </p>
        <div className="space-y-0.5">
          {SITE_LINKS.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setDrawerOpen(false)}
                className="flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[13.5px] font-normal text-[#52534E] transition-colors hover:bg-[#F7F7F5] hover:text-[#0D0D0D] dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-white"
              >
                <Icon
                  className="h-4 w-4 shrink-0 text-[#7A7B75] dark:text-slate-500"
                  strokeWidth={1.5}
                />
                <span className="truncate">{link.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Bottom Account Strip */}
      <div className="shrink-0 border-t border-black/[0.07] p-3 dark:border-white/[0.08]">
        <div className="flex items-center gap-2.5 px-1.5 py-1">
          {user.profileImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.profileImage}
              alt={user.name}
              className="h-8 w-8 shrink-0 rounded-full bg-[#1256D8] object-cover object-top"
            />
          ) : (
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#F2F2EE] text-xs font-medium text-[#0D0D0D] dark:bg-slate-800 dark:text-white">
              {user.name.slice(0, 2).toUpperCase()}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium text-[#0D0D0D] dark:text-white">
              {user.name}
            </p>
            <p className="truncate text-[11.5px] text-[#7A7B75] dark:text-slate-400">
              {user.email}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setDrawerOpen(false);
              onLogout();
            }}
            aria-label="Log out"
            title="Log out"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[#7A7B75] transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full flex-1 bg-[#F7F7F5] text-[#0D0D0D] dark:bg-[#0B0D12] dark:text-slate-100">
      {/* Desktop Fixed Left Sidebar */}
      <aside className="hidden w-[248px] shrink-0 border-r border-black/[0.07] lg:sticky lg:top-0 lg:block lg:h-screen dark:border-white/[0.08]">
        {renderSidebarContent("desktop")}
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Quiet Slim Top Bar (56px mobile, 60px desktop — single clean hamburger on mobile!) */}
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-black/[0.07] bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:h-[60px] lg:px-8 dark:border-white/[0.08] dark:bg-[#11151E]/95">
          {/* Left: Brand mark on mobile + Current section title */}
          <div className="flex min-w-0 items-center gap-2.5">
            <Link
              href="/"
              aria-label="MediConnect home"
              className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#1256D8] lg:hidden [&>svg]:h-4 [&>svg]:w-4"
            >
              <MediConnectWhiteLogo />
            </Link>
            <div className="min-w-0">
              <h1 className="truncate font-sans text-[15px] font-medium tracking-[-0.015em] text-[#0D0D0D] sm:text-base dark:text-white">
                {activeItem?.label || title}
              </h1>
            </div>
          </div>

          {/* Center/Right: Search (desktop) + Action + Single Mobile Hamburger */}
          <div className="flex items-center gap-2">
            {onSearchChange && (
              <div className="hidden h-9 w-[240px] items-center gap-2 rounded-lg border border-black/[0.09] bg-[#F7F7F5] px-3 transition-colors focus-within:border-[#1256D8] focus-within:bg-white md:flex lg:w-[280px] dark:border-white/[0.1] dark:bg-slate-900">
                <Search className="h-3.5 w-3.5 shrink-0 text-[#7A7B75]" strokeWidth={1.5} />
                <input
                  type="text"
                  value={searchValue ?? ""}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="w-full min-w-0 bg-transparent text-[13px] text-[#0D0D0D] placeholder:text-[#8A8B85] outline-none dark:text-white"
                />
                {searchValue && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => onSearchChange("")}
                    className="text-[#7A7B75] hover:text-[#0D0D0D]"
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </button>
                )}
              </div>
            )}

            {headerActions && (
              <div className="hidden sm:flex sm:items-center sm:gap-2">
                {headerActions}
              </div>
            )}

            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setDrawerOpen(true)}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-black/[0.09] bg-white text-[#0D0D0D] transition-colors hover:bg-[#F7F7F5] lg:hidden dark:border-white/[0.1] dark:bg-slate-900 dark:text-white"
            >
              <Menu className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        </header>

        {/* Fluid Workspace Content */}
        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
          {/* Mobile Search Input (only shown on < md) */}
          {onSearchChange && (
            <div className="mb-4 flex h-10 items-center gap-2 rounded-lg border border-black/[0.09] bg-white px-3 focus-within:border-[#1256D8] md:hidden dark:border-white/[0.1] dark:bg-slate-900">
              <Search className="h-4 w-4 shrink-0 text-[#7A7B75]" strokeWidth={1.5} />
              <input
                type="text"
                value={searchValue ?? ""}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full min-w-0 bg-transparent text-[13px] text-[#0D0D0D] placeholder:text-[#8A8B85] outline-none dark:text-white"
              />
              {searchValue && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => onSearchChange("")}
                  className="text-[#7A7B75]"
                >
                  <X className="h-4 w-4" strokeWidth={1.5} />
                </button>
              )}
            </div>
          )}

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Single Mobile & Tablet Slide-Over Drawer (AnimatePresence inside portal!) */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {drawerOpen && (
              <div
                key="dash-mobile-drawer"
                className="fixed inset-0 z-[9999] flex justify-end lg:hidden"
                role="dialog"
                aria-modal="true"
                aria-label="Menu"
              >
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="fixed inset-0 bg-black/35 backdrop-blur-xs"
                  onClick={() => setDrawerOpen(false)}
                />
                <motion.aside
                  initial={{ x: "100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "100%" }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="relative z-10 h-full w-[min(288px,84vw)] border-l border-black/[0.08] bg-white shadow-xl dark:border-white/[0.1] dark:bg-[#11151E]"
                >
                  {renderSidebarContent("mobile")}
                </motion.aside>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}

export default DashboardShell;
