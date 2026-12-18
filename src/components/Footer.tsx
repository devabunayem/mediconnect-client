import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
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
                <span className="text-xl font-extrabold text-slate-900 dark:text-white">
                  MEDI<span className="text-blue-600 dark:text-blue-400">CONNECT</span>
                </span>
                <span className="text-[11px] font-medium text-slate-500">
                  Better Care, Better Connect.
                </span>
              </div>
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed">
              Next-generation telehealth and specialist care booking platform connecting
              patients with verified medical specialists, clinics, and diagnostic centers.
            </p>
            <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
              <strong>Medical Disclaimer:</strong> MediConnect facilitates telehealth scheduling
              and AI triage guidance. Platform content and AI suggestions do not replace
              professional medical diagnosis or emergency care.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-900 dark:text-white">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/doctors" className="hover:text-blue-600">
                  Find Specialists
                </Link>
              </li>
              <li>
                <Link href="/ai-assistant" className="hover:text-blue-600">
                  AI Health Assistant
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-blue-600">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-blue-600">
                  Contact &amp; Support
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-900 dark:text-white">
              Connect
            </h3>
            <div className="mt-4 flex items-center gap-3">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="X (formerly Twitter)"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition hover:border-blue-500 hover:text-blue-600 dark:border-slate-700 dark:text-slate-300"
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

        <div className="mt-10 border-t border-slate-200 pt-6 text-center text-xs dark:border-slate-800">
          © 2026 MediConnect Healthcare Platform. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
