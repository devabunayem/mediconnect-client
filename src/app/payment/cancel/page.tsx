"use client";

import { AlertCircle, ArrowRight } from "lucide-react";
import Link from "next/link";
import { PageBanner } from "@/components/PageBanner";

export default function PaymentCancelPage() {
  return (
    <main className="flex flex-1 flex-col bg-[#FFFFFF] dark:bg-[#0B0D12]">
      <PageBanner
        eyebrow="STRIPE CHECKOUT"
        title="Payment cancelled"
        subtitle="No charge was made. Your slot remains reserved as Pending & Unpaid until you complete payment or cancel it."
      />
      <section className="mx-auto w-full max-w-[600px] flex-1 px-4 py-12 sm:px-6">
        <div className="mc-bento-shell">
          <div className="rounded-[22px] border border-[#E6E6E3] bg-white p-8 text-center dark:border-slate-800 dark:bg-[#11141B]">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 text-amber-600">
              <AlertCircle className="h-8 w-8" />
            </span>
            <h2 className="mt-4 text-xl font-medium text-[#0D0D0D] dark:text-white">
              Checkout was cancelled
            </h2>
            <p className="mt-2 text-sm text-[#61625E]">
              You can complete payment anytime from your Patient Dashboard to
              confirm your consultation slot.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                href="/dashboard/patient"
                className="inline-flex items-center gap-2 rounded-full bg-[#1256D8] px-6 py-3 text-xs font-medium text-white transition hover:bg-[#0D46B8]"
              >
                Back to Patient Dashboard <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/doctors"
                className="mc-mini-pill px-5 py-2.5 text-xs font-medium"
              >
                Browse Specialists
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
