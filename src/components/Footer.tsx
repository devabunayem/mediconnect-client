import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-[#E6E6E3] bg-[#FFFFFF] text-[#61625E] dark:border-slate-800 dark:bg-[#0B0D12] dark:text-slate-400">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1256D8] text-white">
                <svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                  <path
                    d="M12.5 4C12.5 2.89543 13.3954 2 14.5 2H17.5C18.6046 2 19.5 2.89543 19.5 4V12.5H28C29.1046 12.5 30 13.3954 30 14.5V17.5C30 18.6046 29.1046 19.5 28 19.5H19.5V28C19.5 29.1046 18.6046 30 17.5 30H14.5C13.3954 30 12.5 29.1046 12.5 28V19.5H4C2.89543 19.5 2 18.6046 2 17.5V14.5C2 13.3954 2.89543 12.5 4 12.5H12.5V4Z"
                    fill="#FFFFFF"
                  />
                </svg>
              </span>
              <span className="text-lg font-semibold tracking-tight text-[#0D0D0D] dark:text-white">
                MediConnect
              </span>
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed">
              Next-generation telehealth and specialist care booking platform connecting
              patients with verified medical specialists, clinics, and diagnostic centers.
            </p>
            <p className="mt-4 rounded-xl border border-[#E6E6E3] bg-[#F7F7F5] p-3.5 text-xs leading-relaxed text-[#61625E] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              <strong className="text-[#0D0D0D] dark:text-white">Medical Disclaimer:</strong>{" "}
              MediConnect facilitates telehealth scheduling and AI triage guidance.
              Platform content and AI suggestions do not replace professional medical
              diagnosis or emergency care.
            </p>
          </div>

          <div>
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0D0D0D] dark:text-white">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/doctors" className="transition hover:text-[#1256D8]">
                  Find Specialists
                </Link>
              </li>
              <li>
                <Link href="/ai-assistant" className="transition hover:text-[#1256D8]">
                  AI Health Assistant
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition hover:text-[#1256D8]">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition hover:text-[#1256D8]">
                  Contact &amp; Support
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0D0D0D] dark:text-white">
              Connect
            </h3>
            <div className="mt-4 flex items-center gap-3">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="X (formerly Twitter)"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E6E6E3] bg-[#F7F7F5] text-[#0D0D0D] transition hover:border-[#1256D8] hover:text-[#1256D8] dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
            </div>
            <p className="mt-4 text-xs">
              Emergency Helpline:{" "}
              <span className="font-semibold text-[#0D0D0D] dark:text-white">
                999 / +880-1700-000000
              </span>
            </p>
          </div>
        </div>

        <div className="mt-10 border-t border-[#E6E6E3] pt-6 text-center text-xs dark:border-slate-800">
          © 2026 MediConnect Healthcare Platform. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
