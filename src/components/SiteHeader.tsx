"use client";

import { ChevronDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Icon } from "@/sections/hero-and-product-preview/Scenes";

const MENUS = {
  Platform: [
    {
      heading: "CORE CARE",
      items: [
        ["Specialist Booking", "Book verified doctors & clinics", "/doctors", "desk"],
        ["AI Health Assistant", "Symptom triage & department guidance", "/ai-assistant", "fibi"],
        ["Clinics & Departments", "Explore medical specialties", "/#departments", "book"],
        ["Video Telehealth", "Secure online consultations", "/doctors", "plus"],
      ],
    },
    {
      heading: "PORTALS",
      items: [
        ["Patient Dashboard", "", "/dashboard/patient", "sidebar"],
        ["Doctor / Clinic Portal", "", "/dashboard/operator", "flow"],
        ["Admin Governance", "", "/dashboard/admin", "plus"],
        ["My Profile", "", "/profile", "plus"],
      ],
    },
    {
      heading: "TRUST & BILLING",
      items: [
        ["Verified Credentials", "", "/about", "plus"],
        ["Secure Payments", "", "/dashboard/patient", "plus"],
      ],
    },
  ],
  "For Care": [
    {
      heading: "BY ROLE",
      items: [
        ["For Patients", "Instant slot booking & prescriptions", "/doctors", "plus"],
        ["For Doctors & Clinics", "Manage schedules, queue & earnings", "/register", "plus"],
      ],
    },
    {
      heading: "SPECIALTIES",
      items: [
        ["Cardiology", "", "/doctors?department=Cardiology", "plus"],
        ["Neurology", "", "/doctors?department=Neurology", "plus"],
        ["Pediatrics", "", "/doctors?department=Pediatrics", "plus"],
      ],
    },
  ],
  Resources: [
    {
      heading: "LEARN",
      items: [
        ["How MediConnect Works", "4-step booking & care flow", "/#how-it-works", "book"],
        ["AI Health Guidance", "Triage & specialist matching", "/ai-assistant", "fibi"],
        ["Medical Specialties", "Browse all departments", "/#departments", "plus"],
      ],
    },
    {
      heading: "COMPANY",
      items: [
        ["About MediConnect", "", "/about", "plus"],
        ["Contact & Support", "", "/contact", "plus"],
        ["Emergency Helpline", "", "/contact", "plus"],
      ],
    },
    {
      heading: "DISCOVER",
      items: [
        ["Verified Doctors", "", "/doctors", "plus"],
        ["Patient Reviews", "", "/#testimonials", "plus"],
      ],
    },
  ],
} as const;

type MenuKey = keyof typeof MENUS;

export function MediConnectWhiteLogo() {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M12.5 4C12.5 2.89543 13.3954 2 14.5 2H17.5C18.6046 2 19.5 2.89543 19.5 4V12.5H28C29.1046 12.5 30 13.3954 30 14.5V17.5C30 18.6046 29.1046 19.5 28 19.5H19.5V28C19.5 29.1046 18.6046 30 17.5 30H14.5C13.3954 30 12.5 29.1046 12.5 28V19.5H4C2.89543 19.5 2 18.6046 2 17.5V14.5C2 13.3954 2.89543 12.5 4 12.5H12.5V4Z"
        fill="#FFFFFF"
      />
      <circle cx="16" cy="16" r="2.6" fill="#1256D8" />
      <circle cx="16" cy="7.5" r="1.4" fill="#1256D8" />
      <circle cx="16" cy="24.5" r="1.4" fill="#1256D8" />
      <circle cx="7.5" cy="16" r="1.4" fill="#1256D8" />
      <circle cx="24.5" cy="16" r="1.4" fill="#1256D8" />
      <path
        d="M16 9V13.4M16 18.6V23M9 16H13.4M18.6 16H23"
        stroke="#1256D8"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SiteHeader() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState<MenuKey | null>(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const closeRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(null);
        setUserMenuOpen(false);
        setMobileOpen(false);
      }
    };
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      setOpen(null);
      setUserMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const dropdownClass =
    open === "For Care"
      ? "mc-nav-solutions"
      : open
        ? `mc-nav-${open.toLowerCase()}`
        : "";

  return (
    <header
      className={`mc-site-header ${scrolled ? "scrolled" : ""}`}
      onMouseLeave={() => {
        closeRef.current = setTimeout(() => setOpen(null), 140);
      }}
      onMouseEnter={() => {
        if (closeRef.current) clearTimeout(closeRef.current);
      }}
    >
      <div className="mc-nav-inner">
        <Link className="mc-brand" href="/" aria-label="MediConnect home">
          <MediConnectWhiteLogo />
          <b>MediConnect</b>
        </Link>

        <nav className="hidden lg:block" aria-label="Main">
          <div className="mc-nav-links">
            {(Object.keys(MENUS) as MenuKey[]).map((name) => (
              <button
                key={name}
                type="button"
                onMouseEnter={() => setOpen(name)}
                onFocus={() => setOpen(name)}
                onClick={() => setOpen(open === name ? null : name)}
                aria-expanded={open === name}
              >
                {name}
                <ChevronDown className="h-3.5 w-3.5 opacity-80" />
              </button>
            ))}
            <Link href="/doctors" onMouseEnter={() => setOpen(null)}>
              Specialists
            </Link>
            <Link href="/contact" onMouseEnter={() => setOpen(null)}>
              Contact
            </Link>
          </div>

          {open && (
            <div className={`mc-nav-dropdown ${dropdownClass}`}>
              <div className="mc-menu-cols">
                {MENUS[open].map((col) => (
                  <div className="mc-menu-col" key={col.heading}>
                    <small>{col.heading}</small>
                    {col.items.map(([name, text, path, icon]) => (
                      <Link key={name} href={path} onClick={() => setOpen(null)}>
                        <Icon name={icon} />
                        <span>
                          <b>{name}</b>
                          {text && <p>{text}</p>}
                        </span>
                      </Link>
                    ))}
                  </div>
                ))}
                {open !== "Resources" && (
                  <Link
                    className="mc-menu-feature"
                    href={open === "Platform" ? "/doctors" : "/ai-assistant"}
                    onClick={() => setOpen(null)}
                  >
                    <div className="mc-feature-art">
                      <span>✦</span>
                    </div>
                    <small>{open === "Platform" ? "LIVE CARE" : "AI TRIAGE"}</small>
                    <b>
                      {open === "Platform"
                        ? "Find a Verified Specialist →"
                        : "Try AI Health Assistant →"}
                    </b>
                    {open === "Platform" && (
                      <p>
                        Browse verified doctors, inspect open consultation slots, and book
                        instantly.
                      </p>
                    )}
                  </Link>
                )}
              </div>
            </div>
          )}
        </nav>

        <div className="mc-nav-actions">
          {user ? (
            <div className="mc-user-menu-wrap hidden md:block">
              <button
                type="button"
                className="mc-pill mc-glass mc-user-trigger"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                aria-expanded={userMenuOpen}
              >
                <span className="mc-user-avatar overflow-hidden">
                  {user.profileImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={user.profileImage}
                      alt={user.name}
                      className="h-full w-full rounded-full object-cover"
                    />
                  ) : (
                    user.name.charAt(0).toUpperCase()
                  )}
                </span>
                <span className="mc-user-name">{user.name}</span>
                <span className="mc-user-role-badge">{user.role}</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
              {userMenuOpen && (
                <div className="mc-user-dropdown">
                  <Link
                    href={`/dashboard/${user.role}`}
                    onClick={() => setUserMenuOpen(false)}
                  >
                    Dashboard
                  </Link>
                  <Link
                    href={`/dashboard/${user.role}`}
                    onClick={() => setUserMenuOpen(false)}
                  >
                    {user.role === "operator" ? "Schedule Queue" : "My Appointments"}
                  </Link>
                  <Link href="/profile" onClick={() => setUserMenuOpen(false)}>
                    Profile Settings
                  </Link>
                  <hr />
                  <button
                    type="button"
                    className="mc-user-logout"
                    onClick={() => {
                      setUserMenuOpen(false);
                      logout();
                    }}
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link className="mc-pill mc-glass" href="/login">
                Log in
              </Link>
              <Link className="mc-pill mc-white" href="/register">
                Get Started
              </Link>
            </>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle mobile navigation"
            className="ml-1 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="relative z-[99999] mx-4 mt-2 rounded-2xl border border-white/20 bg-white p-4 text-[#0D0D0D] shadow-xl lg:hidden">
          <div className="flex flex-col gap-2.5 text-sm font-medium">
            {user && (
              <div className="flex items-center gap-2.5 rounded-xl bg-[#FAF9F7] p-2.5 md:hidden">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#1256D8] text-xs font-semibold text-white">
                  {user.profileImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={user.profileImage}
                      alt={user.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    user.name.charAt(0).toUpperCase()
                  )}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold text-[#0D0D0D]">
                    {user.name}
                  </p>
                  <p className="text-[11px] capitalize text-[#61625E]">
                    {user.role}
                  </p>
                </div>
              </div>
            )}
            <Link href="/" onClick={() => setMobileOpen(false)}>
              Home
            </Link>
            <Link href="/doctors" onClick={() => setMobileOpen(false)}>
              Specialists
            </Link>
            <Link href="/about" onClick={() => setMobileOpen(false)}>
              About MediConnect
            </Link>
            <Link href="/contact" onClick={() => setMobileOpen(false)}>
              Contact &amp; Support
            </Link>
            <hr className="border-[#E6E6E3]" />
            {user ? (
              <>
                <Link
                  href={`/dashboard/${user.role}`}
                  onClick={() => setMobileOpen(false)}
                  className="text-[#1256D8]"
                >
                  Dashboard ({user.role})
                </Link>
                <Link href="/profile" onClick={() => setMobileOpen(false)}>
                  Profile Settings
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    logout();
                  }}
                  className="text-left text-rose-600"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="flex gap-2 pt-1">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-full border border-[#E6E6E3] py-2 text-center"
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-full bg-[#1256D8] py-2 text-center text-white"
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
