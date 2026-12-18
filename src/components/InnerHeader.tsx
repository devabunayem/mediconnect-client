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
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Find Specialists", href: "/doctors" },
  { label: "Departments", href: "/#departments" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

function InnerHeaderContent() {
  const pathname = usePathname();
  const { user, logout, loading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Home page renders its own Hero header
  if (pathname === "/") return null;

  const dashboardHref = user ? `/dashboard/${user.role}` : "/login";

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    setMobileOpen(false);
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E6E6E3] bg-[#FFFFFF]/95 backdrop-blur-md dark:border-slate-800 dark:bg-[#0B0D12]/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1256D8] text-white">
            <svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <path
                d="M12.5 4C12.5 2.89543 13.3954 2 14.5 2H17.5C18.6046 2 19.5 2.89543 19.5 4V12.5H28C29.1046 12.5 30 13.3954 30 14.5V17.5C30 18.6046 29.1046 19.5 28 19.5H19.5V28C19.5 29.1046 18.6046 30 17.5 30H14.5C13.3954 30 12.5 29.1046 12.5 28V19.5H4C2.89543 19.5 2 18.6046 2 17.5V14.5C2 13.3954 2.89543 12.5 4 12.5H12.5V4Z"
                fill="#FFFFFF"
              />
            </svg>
          </span>
          <span className="text-base font-semibold tracking-tight text-[#0D0D0D] dark:text-white">
            MediConnect
          </span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm font-medium transition ${
                pathname === link.href
                  ? "text-[#1256D8] dark:text-blue-400"
                  : "text-[#61625E] hover:text-[#0D0D0D] dark:text-slate-400 dark:hover:text-white"
              }`}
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
            className="rounded-lg border border-[#E6E6E3] p-2 text-[#61625E] transition hover:bg-[#F7F7F5] dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {loading ? (
            <div className="h-9 w-28 animate-pulse rounded-full bg-[#F3F3F0] dark:bg-slate-800" />
          ) : user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-full border border-[#E6E6E3] bg-[#F7F7F5] py-1.5 pl-2 pr-3 text-sm font-medium text-[#0D0D0D] transition hover:border-[#1256D8] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1256D8] text-xs font-semibold text-white">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-[110px] truncate">{user.name}</span>
                <span className="rounded-full bg-[#1256D8]/10 px-2 py-0.5 text-[11px] font-semibold capitalize text-[#1256D8] dark:bg-blue-950 dark:text-blue-300">
                  {user.role}
                </span>
                <ChevronDown className="h-4 w-4 text-[#61625E]" />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-[#E6E6E3] bg-white p-1.5 shadow-lg dark:border-slate-800 dark:bg-slate-900">
                  <Link
                    href={dashboardHref}
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#0D0D0D] hover:bg-[#F7F7F5] dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <LayoutDashboard className="h-4 w-4 text-[#1256D8]" />
                    Dashboard
                  </Link>
                  <Link
                    href={dashboardHref}
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#0D0D0D] hover:bg-[#F7F7F5] dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <CalendarCheck className="h-4 w-4 text-[#1256D8]" />
                    {user.role === "operator" ? "Schedule Queue" : "My Appointments"}
                  </Link>
                  <Link
                    href="/profile"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#0D0D0D] hover:bg-[#F7F7F5] dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <UserIcon className="h-4 w-4 text-[#1256D8]" />
                    Profile Settings
                  </Link>
                  <hr className="my-1 border-[#E6E6E3] dark:border-slate-800" />
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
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
                className="rounded-full px-4 py-2 text-sm font-medium text-[#0D0D0D] transition hover:bg-[#F7F7F5] dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-[#1256D8] px-5 py-2 text-sm font-medium text-white transition hover:bg-[#0f48b8]"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle menu"
          className="rounded-lg p-2 text-[#0D0D0D] md:hidden dark:text-white"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#E6E6E3] bg-white px-4 py-4 md:hidden dark:border-slate-800 dark:bg-[#0B0D12]">
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="text-sm font-medium text-[#0D0D0D] dark:text-slate-200"
              >
                {link.label}
              </Link>
            ))}
            <hr className="border-[#E6E6E3] dark:border-slate-800" />
            {user ? (
              <>
                <Link
                  href={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className="text-sm font-semibold text-[#1256D8]"
                >
                  Dashboard ({user.role})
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
                  className="flex-1 rounded-full border border-[#E6E6E3] py-2 text-center text-sm font-semibold"
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-full bg-[#1256D8] py-2 text-center text-sm font-semibold text-white"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export function InnerHeader() {
  return (
    <Suspense fallback={null}>
      <InnerHeaderContent />
    </Suspense>
  );
}
