import { ArrowLeft, Search } from "lucide-react";
import Link from "next/link";
import { PageBanner } from "@/components/PageBanner";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col bg-[#FFFFFF] dark:bg-[#0B0D12]">
      <PageBanner
        eyebrow="404 · NOT FOUND"
        title="Page not found"
        subtitle="The page you are looking for may have moved or no longer exists."
      />

      <section className="mx-auto flex w-full max-w-[680px] flex-1 items-center justify-center px-4 py-16 sm:px-6">
        <div className="mc-bento-shell w-full">
          <div className="mc-bento-card p-8 text-center sm:p-10">
            <p className="font-mono text-5xl font-semibold tracking-tight text-[#1256D8]">
              404
            </p>
            <h2 className="mt-3 text-xl font-medium tracking-[-0.02em] text-[#0D0D0D] dark:text-white">
              We couldn&apos;t locate that route
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#61625E] dark:text-slate-400">
              Return home or browse verified specialists across cardiology,
              neurology, pediatrics, dermatology, and more.
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#1256D8] px-6 text-sm font-medium text-white transition hover:bg-[#0D46B8] sm:w-auto"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Home
              </Link>
              <Link
                href="/doctors"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#E6E6E3] bg-white px-6 text-sm font-medium text-[#0D0D0D] transition hover:border-[#1256D8] hover:text-[#1256D8] sm:w-auto"
              >
                <Search className="h-4 w-4" />
                Find Specialists
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
