import { ArrowRight, Mail, Phone } from "lucide-react";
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
  { label: "Contact", href: "/contact" },
];

const ACCOUNT_LINKS = [
  { label: "Patient Dashboard", href: "/dashboard/patient" },
  { label: "Doctor Portal", href: "/dashboard/operator" },
  { label: "Sign In", href: "/login" },
  { label: "Create Account", href: "/register" },
];

const LEGAL_LINKS = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
  { label: "Emergency Care", href: "/emergency" },
  { label: "Patient Support", href: "/contact" },
];

export function Footer() {
  return (
    <footer className="mc-lazy-section relative overflow-hidden bg-[#FFFFFF] text-[#5F605B] dark:bg-[#0B0D12] dark:text-slate-400">
      <div className="mx-auto max-w-[1160px] px-4 pt-10 sm:px-6 sm:pt-14 lg:px-8">
        {/* Double-Border Bento Footer Frame */}
        <div className="mc-bento-shell space-y-2">
          {/* Top Living Cobalt CTA Card */}
          <div className="relative isolate overflow-hidden rounded-[20px] bg-[#1256D8] px-6 py-8 text-white sm:px-10 sm:py-10">
            <CobaltField className="mc-hero-field" />
            <div className="relative z-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-lg">
                <h2 className="font-sans text-2xl font-normal tracking-[-0.035em] text-white sm:text-[34px] sm:leading-[1.12]">
                  Book a verified specialist{" "}
                  <span className="text-white/65">in minutes</span>
                </h2>
                <p className="mt-2.5 text-[13.5px] leading-relaxed text-white/80">
                  Real-time slots across accredited clinics with instant online
                  video or in-person consultations.
                </p>
              </div>

              <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
                <Link
                  href="/doctors"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 font-sans text-xs font-medium text-[#0D0D0D] transition hover:bg-[#FAF9F7]"
                >
                  Find a Specialist
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/ai-assistant"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0D0D0D] px-6 py-3 font-sans text-xs font-medium text-white transition hover:bg-[#1f1f1f]"
                >
                  <span className="grid h-4 w-4 place-items-center [&>svg]:h-3.5 [&>svg]:w-3.5">
                    <MediConnectWhiteLogo />
                  </span>
                  Try AI Assistant
                </Link>
              </div>
            </div>
          </div>

          {/* Clean Editorial Directory Card */}
          <div className="mc-bento-card px-6 py-8 sm:px-10 sm:py-10">
            <div className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-12 lg:gap-8">
              {/* Brand Column */}
              <div className="col-span-2 flex flex-col justify-between lg:col-span-4 lg:pr-6">
                <div>
                  <Link href="/" className="inline-flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#1256D8] [&>svg]:h-5 [&>svg]:w-5">
                      <MediConnectWhiteLogo />
                    </span>
                    <span className="font-sans text-[17px] font-semibold tracking-[-0.02em] text-[#0D0D0D] dark:text-white">
                      MediConnect
                    </span>
                  </Link>

                  <p className="mt-3.5 max-w-xs text-[13px] leading-relaxed text-[#5F605B] dark:text-slate-400">
                    Trusted telehealth and specialist care platform connecting
                    patients with verified doctors and accredited clinics
                    nationwide.
                  </p>
                </div>

                {/* Compact Contact & Social Row */}
                <div className="mt-6 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#4A4B47] dark:text-slate-300">
                    <a
                      href="tel:+8809612345678"
                      className="inline-flex items-center gap-1.5 transition hover:text-[#1256D8]"
                    >
                      <Phone className="h-3.5 w-3.5 text-[#1256D8]" />
                      +880 9612-345678
                    </a>
                    <a
                      href="mailto:care@mediconnect.com.bd"
                      className="inline-flex items-center gap-1.5 transition hover:text-[#1256D8]"
                    >
                      <Mail className="h-3.5 w-3.5 text-[#1256D8]" />
                      care@mediconnect.com.bd
                    </a>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <a
                      href="https://x.com"
                      target="_blank"
                      rel="noreferrer"
                      aria-label="X (formerly Twitter)"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E6E6E3] bg-[#FAF9F7] text-[#0D0D0D] transition hover:border-[#1256D8] hover:text-[#1256D8] dark:border-slate-800 dark:bg-slate-900 dark:text-white"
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
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E6E6E3] bg-[#FAF9F7] text-[#0D0D0D] transition hover:border-[#1256D8] hover:text-[#1256D8] dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                    >
                      <svg
                        className="h-3 w-3 fill-current"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11.5H3V9.75Zm6.75 0h3.84v1.57h.05c.54-1.01 1.85-2.08 3.81-2.08 4.07 0 4.82 2.68 4.82 6.16v5.85h-4v-5.19c0-1.24-.02-2.83-1.72-2.83-1.73 0-1.99 1.35-1.99 2.74v5.28h-4V9.75Z" />
                      </svg>
                    </a>
                  </div>
                </div>
              </div>

              {/* Departments */}
              <div className="lg:col-span-2">
                <h3 className="font-sans text-[13px] font-semibold tracking-[-0.01em] text-[#0D0D0D] dark:text-white">
                  Departments
                </h3>
                <ul className="mt-3.5 space-y-2 text-[13px]">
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

              {/* Platform */}
              <div className="lg:col-span-2">
                <h3 className="font-sans text-[13px] font-semibold tracking-[-0.01em] text-[#0D0D0D] dark:text-white">
                  Platform
                </h3>
                <ul className="mt-3.5 space-y-2 text-[13px]">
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

              {/* Account */}
              <div className="lg:col-span-2">
                <h3 className="font-sans text-[13px] font-semibold tracking-[-0.01em] text-[#0D0D0D] dark:text-white">
                  Account
                </h3>
                <ul className="mt-3.5 space-y-2 text-[13px]">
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

              {/* Legal & Support */}
              <div className="lg:col-span-2">
                <h3 className="font-sans text-[13px] font-semibold tracking-[-0.01em] text-[#0D0D0D] dark:text-white">
                  Legal
                </h3>
                <ul className="mt-3.5 space-y-2 text-[13px]">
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

            <div className="mt-8 border-t border-[#EFEFEB] pt-4 dark:border-slate-800">
              <p className="text-[11.5px] leading-relaxed text-[#7A7B75] dark:text-slate-400">
                Medical notice: MediConnect supports appointment scheduling and
                general triage guidance only and does not replace emergency or
                in-person physician care. For medical emergencies, call{" "}
                <strong className="font-semibold text-[#0D0D0D] dark:text-white">
                  999
                </strong>{" "}
                immediately.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Width Animated Cobalt Sheen Wordmark with © */}
      <FooterWordmark />
    </footer>
  );
}
