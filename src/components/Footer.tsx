import { ArrowRight, Mail, MapPin, Phone, Sparkles } from "lucide-react";
import Link from "next/link";
import { CobaltField } from "./CobaltField";
import { FooterWordmark } from "./FooterWordmark";
import { MediConnectWhiteLogo } from "./SiteHeader";

const DEPARTMENT_LINKS = [
  "Cardiology",
  "Neurology",
  "Pediatrics",
  "Dermatology",
  "Orthopedics",
  "General Medicine",
];

const PLATFORM_LINKS = [
  { label: "Find Specialists", href: "/doctors" },
  { label: "AI Health Assistant", href: "/ai-assistant" },
  { label: "About Us", href: "/about" },
  { label: "Contact & Support", href: "/contact" },
];

const ACCOUNT_LINKS = [
  { label: "Patient Dashboard", href: "/dashboard/patient" },
  { label: "Doctor / Clinic Portal", href: "/dashboard/operator" },
  { label: "Sign In", href: "/login" },
  { label: "Create Account", href: "/register" },
];

const LEGAL_LINKS = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
  { label: "Patient Support", href: "/contact" },
  { label: "Emergency Care", href: "/emergency" },
];

export function Footer() {
  return (
    <footer className="mc-lazy-section relative overflow-hidden border-t border-[#E6E6E3] bg-[#FFFFFF] text-[#61625E] dark:border-slate-800 dark:bg-[#0B0D12] dark:text-slate-400">
      <div className="mx-auto max-w-[1160px] px-4 pt-8 sm:px-6 sm:pt-12 lg:px-8">
        {/* Pre-Footer Living Cobalt CTA Card */}
        <div className="relative isolate overflow-hidden rounded-[22px] bg-[#1256D8] px-5 py-7 text-white sm:rounded-[28px] sm:px-10 sm:py-11">
          <CobaltField className="mc-hero-field" />
          <div className="relative z-10 flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-center lg:gap-6">
            <div className="max-w-xl">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-white/75 sm:text-[10.5px]">
                READY FOR CARE
              </span>
              <h2 className="mt-2 text-2xl font-normal tracking-[-0.03em] text-white sm:text-[34px] sm:leading-[1.12]">
                Book your verified specialist{" "}
                <span className="text-white/65">in minutes</span>
              </h2>
              <p className="mt-2 text-[13px] text-white/80 sm:text-sm">
                Compare real-time availability across accredited clinics and reserve
                online video or in-person visits with zero booking surcharge.
              </p>
            </div>

            <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
              <Link
                href="/doctors"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-medium text-[#0D0D0D] transition hover:bg-[#FAF9F7]"
              >
                Find a Specialist <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/ai-assistant"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0D0D0D] px-6 py-3 text-xs font-medium text-white transition hover:bg-[#1f1f1f]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Try AI Triage
              </Link>
            </div>
          </div>
        </div>

        {/* Main 5-Column Editorial Directory Grid (2-col on mobile for compact height) */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 border-b border-[#EFEFEB] pb-9 pt-10 lg:grid-cols-12 lg:gap-8 lg:pb-12 lg:pt-14 dark:border-slate-800">
          {/* Brand & Realistic Contact Column */}
          <div className="col-span-2 lg:col-span-4 lg:pr-6">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1256D8]">
                <MediConnectWhiteLogo />
              </span>
              <span className="text-lg font-semibold tracking-[-0.02em] text-[#0D0D0D] dark:text-white">
                MediConnect
              </span>
            </Link>

            <p className="mt-4 max-w-sm text-[13.5px] leading-relaxed text-[#61625E] dark:text-slate-400">
              Dhaka-based telehealth and specialist care platform connecting
              patients with BMDC-verified doctors and partner diagnostic clinics.
            </p>

            {/* Realistic Contact Details */}
            <div className="mt-5 space-y-2 text-xs text-[#4A4B47] dark:text-slate-300">
              <div className="inline-flex flex-wrap items-center gap-1.5 rounded-full border border-[#E6E6E3] bg-[#FAF9F7] px-3 py-1.5 text-[11.5px] sm:gap-2 sm:px-3.5 sm:py-2 sm:text-xs dark:border-slate-800 dark:bg-slate-900">
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#1256D8]" />
                <span className="text-[#61625E]">24/7 Helpline:</span>
                <span className="font-semibold text-[#0D0D0D] dark:text-white">
                  +880 9612-345678
                </span>
              </div>
              <p className="flex items-center gap-2 pt-1">
                <Mail className="h-3.5 w-3.5 shrink-0 text-[#1256D8]" />
                <span>care@mediconnect.com.bd</span>
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#1256D8]" />
                <span>House 42, Road 11, Banani, Dhaka 1213</span>
              </p>
            </div>

            {/* Social Links */}
            <div className="mt-5 flex items-center gap-2.5">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="X (formerly Twitter)"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E6E6E3] bg-[#FFFFFF] text-[#0D0D0D] transition hover:border-[#1256D8] hover:text-[#1256D8] dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              >
                <svg
                  className="h-3.5 w-3.5 fill-current"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E6E6E3] bg-[#FFFFFF] text-[#0D0D0D] transition hover:border-[#1256D8] hover:text-[#1256D8] dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              >
                <svg
                  className="h-3.5 w-3.5 fill-current"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11.5H3V9.75Zm6.75 0h3.84v1.57h.05c.54-1.01 1.85-2.08 3.81-2.08 4.07 0 4.82 2.68 4.82 6.16v5.85h-4v-5.19c0-1.24-.02-2.83-1.72-2.83-1.73 0-1.99 1.35-1.99 2.74v5.28h-4V9.75Z" />
                </svg>
              </a>
              <Link
                href="/contact"
                aria-label="Contact MediConnect"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E6E6E3] bg-[#FFFFFF] text-[#0D0D0D] transition hover:border-[#1256D8] hover:text-[#1256D8] dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              >
                <Mail className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Departments Column */}
          <div className="lg:col-span-2">
            <h3 className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#939390]">
              DEPARTMENTS
            </h3>
            <ul className="mt-4 space-y-2.5 text-[13.5px]">
              {DEPARTMENT_LINKS.map((dept) => (
                <li key={dept}>
                  <Link
                    href={`/doctors?department=${encodeURIComponent(dept)}`}
                    className="transition hover:text-[#1256D8] dark:hover:text-blue-400"
                  >
                    {dept}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Platform Column */}
          <div className="lg:col-span-2">
            <h3 className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#939390]">
              PLATFORM
            </h3>
            <ul className="mt-4 space-y-2.5 text-[13.5px]">
              {PLATFORM_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="transition hover:text-[#1256D8] dark:hover:text-blue-400"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Accounts Column */}
          <div className="lg:col-span-2">
            <h3 className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#939390]">
              FOR YOU
            </h3>
            <ul className="mt-4 space-y-2.5 text-[13.5px]">
              {ACCOUNT_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="transition hover:text-[#1256D8] dark:hover:text-blue-400"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Privacy, Terms & Support Column (Moved Up) */}
          <div className="lg:col-span-2">
            <h3 className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#939390]">
              LEGAL &amp; SUPPORT
            </h3>
            <ul className="mt-4 space-y-2.5 text-[13.5px]">
              {LEGAL_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="transition hover:text-[#1256D8] dark:hover:text-blue-400"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Full-Width Animated Cobalt Sheen Wordmark with © */}
      <FooterWordmark />
    </footer>
  );
}
