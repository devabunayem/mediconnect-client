import { ArrowRight, CheckCircle2, Mail, Phone, Sparkles } from "lucide-react";
import Link from "next/link";
import { CobaltField } from "./CobaltField";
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

const TRUST_POINTS = [
  "Verified Credentials",
  "Collision-Free Slots",
  "Online & In-Person Care",
  "Transparent Pricing",
];

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-[#E6E6E3] bg-[#FFFFFF] text-[#61625E] dark:border-slate-800 dark:bg-[#0B0D12] dark:text-slate-400">
      <div className="mx-auto max-w-[1160px] px-4 pt-12 sm:px-6 lg:px-8">
        {/* Pre-Footer Living Cobalt CTA Card */}
        <div className="relative isolate overflow-hidden rounded-[28px] bg-[#1256D8] px-6 py-9 text-white sm:px-10 sm:py-11">
          <CobaltField className="mc-hero-field" />
          <div className="relative z-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-white/75">
                READY FOR CARE
              </span>
              <h2 className="mt-2 text-2xl font-normal tracking-[-0.03em] text-white sm:text-[34px] sm:leading-[1.12]">
                Book your verified specialist{" "}
                <span className="text-white/65">in minutes</span>
              </h2>
              <p className="mt-2 text-sm text-white/80">
                Compare real-time availability across accredited clinics and reserve
                online video or in-person visits with zero booking surcharge.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/doctors"
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-medium text-[#0D0D0D] transition hover:bg-[#FAF9F7]"
              >
                Find a Specialist <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/ai-assistant"
                className="inline-flex items-center gap-2 rounded-full bg-[#0D0D0D] px-6 py-3 text-xs font-medium text-white transition hover:bg-[#1f1f1f]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Try AI Triage
              </Link>
            </div>
          </div>
        </div>

        {/* Main 5-Column Editorial Directory Grid */}
        <div className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand Column */}
          <div className="sm:col-span-2 lg:col-span-4 lg:pr-6">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1256D8]">
                <MediConnectWhiteLogo />
              </span>
              <span className="text-lg font-semibold tracking-[-0.02em] text-[#0D0D0D] dark:text-white">
                MediConnect
              </span>
            </Link>

            <p className="mt-4 max-w-sm text-[13.5px] leading-relaxed text-[#61625E] dark:text-slate-400">
              Next-generation telehealth and specialist care booking platform
              connecting patients with verified doctors, clinics, and diagnostic
              centers.
            </p>

            {/* Single-Line Emergency Helpline Pill */}
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#E6E6E3] bg-[#FAF9F7] px-3.5 py-2 text-xs whitespace-nowrap dark:border-slate-800 dark:bg-slate-900">
              <Phone className="h-3.5 w-3.5 shrink-0 text-[#1256D8]" />
              <span className="text-[#61625E]">Emergency:</span>
              <span className="font-semibold text-[#0D0D0D] dark:text-white">
                999 · +880 1700-000000
              </span>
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

          {/* Care & Trust Column */}
          <div className="lg:col-span-2">
            <h3 className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#939390]">
              CARE STANDARDS
            </h3>
            <ul className="mt-4 space-y-2.5 text-[13px]">
              {TRUST_POINTS.map((point) => (
                <li key={point} className="flex items-center gap-2 text-[#4A4B47] dark:text-slate-300">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#1256D8]" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Full-Width Medical Disclaimer Strip */}
        <div className="rounded-2xl bg-[#FAF9F7] px-5 py-3.5 text-center text-[12px] leading-relaxed text-[#61625E] sm:text-left dark:bg-slate-900/70 dark:text-slate-400">
          <strong className="font-semibold text-[#0D0D0D] dark:text-white">
            Medical Disclaimer:
          </strong>{" "}
          MediConnect facilitates telehealth scheduling and AI triage guidance.
          Platform content and AI suggestions do not replace professional medical
          diagnosis or emergency care.
        </div>

        {/* Bottom Legal & Status Bar */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-[#EFEFEB] py-6 text-xs sm:flex-row dark:border-slate-800">
          <p className="text-[#7A7B76]">
            © 2026 MediConnect Healthcare Platform. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-5 text-[#61625E]">
            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-emerald-700 dark:text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              All systems operational
            </span>
            <Link href="/about" className="transition hover:text-[#1256D8]">
              Privacy
            </Link>
            <Link href="/about" className="transition hover:text-[#1256D8]">
              Terms
            </Link>
            <Link href="/contact" className="transition hover:text-[#1256D8]">
              Support
            </Link>
          </div>
        </div>
      </div>

      {/* Oversized Subtle Editorial Wordmark */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none overflow-hidden text-center"
      >
        <p className="-mb-3 text-[clamp(3.6rem,13.5vw,10.5rem)] font-medium leading-[0.82] tracking-[-0.06em] text-[#0D0D0D]/[0.045] dark:text-white/[0.04]">
          MediConnect
        </p>
      </div>
    </footer>
  );
}
