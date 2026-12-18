import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-[#EBEBEB] bg-[#FFFFFF] text-[#303030]/80 dark:border-[#303030] dark:bg-[#1a1a1a] dark:text-[#9EA8B1]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2.5">
              <img
                src="/images/mediconnect-icon.png"
                alt="MediConnect Logo"
                className="h-9 w-9 object-contain"
              />
              <div className="flex flex-col leading-none">
                <span className="text-xl font-extrabold text-[#303030] dark:text-[#FFFFFF]">
                  MEDI<span className="text-[#9EA8B1]">CONNECT</span>
                </span>
                <span className="text-[11px] font-medium text-[#9EA8B1]">
                  Better Care, Better Connect.
                </span>
              </div>
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed">
              Next-generation telehealth and specialist care booking platform connecting
              patients with verified medical specialists, clinics, and diagnostic centers.
            </p>
            <p className="mt-4 rounded-xl border border-[#EBEBEB] bg-[#EBEBEB]/60 p-3 text-xs text-[#303030] dark:border-[#303030] dark:bg-[#262626] dark:text-[#EBEBEB]">
              <strong>Medical Disclaimer:</strong> MediConnect facilitates telehealth scheduling
              and AI triage guidance. Platform content and AI suggestions do not replace
              professional medical diagnosis or emergency care.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#303030] dark:text-[#FFFFFF]">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/doctors" className="hover:text-[#303030] dark:hover:text-[#FFFFFF]">
                  Find Specialists
                </Link>
              </li>
              <li>
                <Link href="/ai-assistant" className="hover:text-[#303030] dark:hover:text-[#FFFFFF]">
                  AI Health Assistant
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#303030] dark:hover:text-[#FFFFFF]">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#303030] dark:hover:text-[#FFFFFF]">
                  Contact &amp; Support
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#303030] dark:text-[#FFFFFF]">
              Connect
            </h3>
            <div className="mt-4 flex items-center gap-3">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="X (formerly Twitter)"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#EBEBEB] text-[#303030] transition hover:border-[#9EA8B1] dark:border-[#303030] dark:text-[#FFFFFF]"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
            </div>
            <p className="mt-4 text-xs">
              Emergency Helpline: <span className="font-semibold">999 / +880-1700-000000</span>
            </p>
          </div>
        </div>

        <div className="mt-10 border-t border-[#EBEBEB] pt-6 text-center text-xs dark:border-[#303030]">
          © 2026 MediConnect Healthcare Platform. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
