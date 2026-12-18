"use client";

import {
  CalendarCheck,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Sun,
  User as UserIcon,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Find Specialists", href: "/doctors" },
  { label: "Clinics & Departments", href: "/#departments" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "AI Health Assistant", href: "/ai-assistant" },
];

export function Navbar() {
  const { user, logout, loading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardHref = user ? `/dashboard/${user.role}` : "/login";

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    setMobileOpen(false);
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#EBEBEB] bg-[#FFFFFF] dark:border-[#303030] dark:bg-[#1a1a1a]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <img
            src="/images/mediconnect-icon.png"
            alt="MediConnect Logo"
            className="h-9 w-9 object-contain"
          />
          <div className="flex flex-col leading-none">
            <span className="text-lg font-extrabold tracking-tight text-[#303030] dark:text-[#FFFFFF]">
              MEDI<span className="text-[#9EA8B1]">CONNECT</span>
            </span>
            <span className="text-[10px] font-medium text-[#9EA8B1]">
              Better Care, Better Connect.
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[#303030]/80 transition hover:text-[#303030] dark:text-[#EBEBEB]/80 dark:hover:text-[#FFFFFF]"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="rounded-lg border border-[#EBEBEB] bg-[#FFFFFF] p-2 text-[#303030] transition hover:bg-[#EBEBEB] dark:border-[#303030] dark:bg-[#262626] dark:text-[#FFFFFF]"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {loading ? (
            <div className="h-9 w-28 animate-pulse rounded-lg bg-[#EBEBEB] dark:bg-[#303030]" />
          ) : user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                className="flex items-center gap-2.5 rounded-full border border-[#EBEBEB] bg-[#EBEBEB]/50 py-1.5 pl-2 pr-3 text-sm font-medium text-[#303030] transition hover:border-[#9EA8B1] dark:border-[#303030] dark:bg-[#262626] dark:text-[#FFFFFF]"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#303030] text-xs font-semibold text-[#FFFFFF] dark:bg-[#9EA8B1] dark:text-[#303030]">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-[120px] truncate">{user.name}</span>
                <span className="rounded-full bg-[#9EA8B1]/25 px-2 py-0.5 text-[11px] font-semibold capitalize text-[#303030] dark:text-[#EBEBEB]">
                  {user.role}
                </span>
                <ChevronDown className="h-4 w-4 text-[#9EA8B1]" />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-[#EBEBEB] bg-[#FFFFFF] p-1.5 shadow-lg dark:border-[#303030] dark:bg-[#262626]">
                  <Link
                    href={dashboardHref}
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[#303030] hover:bg-[#EBEBEB] dark:text-[#FFFFFF] dark:hover:bg-[#303030]"
                  >
                    <LayoutDashboard className="h-4 w-4 text-[#9EA8B1]" />
                    Dashboard
                  </Link>
                  <Link
                    href={dashboardHref}
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[#303030] hover:bg-[#EBEBEB] dark:text-[#FFFFFF] dark:hover:bg-[#303030]"
                  >
                    <CalendarCheck className="h-4 w-4 text-[#9EA8B1]" />
                    {user.role === "operator" ? "Schedule Queue" : "My Appointments"}
                  </Link>
                  <Link
                    href="/profile"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[#303030] hover:bg-[#EBEBEB] dark:text-[#FFFFFF] dark:hover:bg-[#303030]"
                  >
                    <UserIcon className="h-4 w-4 text-[#9EA8B1]" />
                    Profile Settings
                  </Link>
                  <hr className="my-1 border-[#EBEBEB] dark:border-[#303030]" />
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-full px-4 py-2 text-sm font-semibold text-[#303030] transition hover:bg-[#EBEBEB] dark:text-[#FFFFFF] dark:hover:bg-[#303030]"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-[#303030] px-5 py-2 text-sm font-semibold text-[#FFFFFF] transition hover:bg-[#303030]/90 dark:bg-[#FFFFFF] dark:text-[#303030]"
              >
                Register
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle menu"
          className="rounded-lg p-2 text-[#303030] md:hidden dark:text-[#FFFFFF]"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#EBEBEB] bg-[#FFFFFF] px-4 py-4 md:hidden dark:border-[#303030] dark:bg-[#1a1a1a]">
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="text-sm font-medium text-[#303030] dark:text-[#EBEBEB]"
              >
                {link.label}
              </Link>
            ))}
            <hr className="border-[#EBEBEB] dark:border-[#303030]" />
            {user ? (
              <>
                <Link
                  href={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className="text-sm font-semibold text-[#303030] dark:text-[#FFFFFF]"
                >
                  Dashboard ({user.role})
                </Link>
                <Link
                  href="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="text-sm font-medium text-[#303030] dark:text-[#EBEBEB]"
                >
                  Profile Settings
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-left text-sm font-semibold text-rose-600"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="flex gap-3 pt-1">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-full border border-[#9EA8B1] py-2 text-center text-sm font-semibold text-[#303030] dark:text-[#FFFFFF]"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-full bg-[#303030] py-2 text-center text-sm font-semibold text-[#FFFFFF] dark:bg-[#FFFFFF] dark:text-[#303030]"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
