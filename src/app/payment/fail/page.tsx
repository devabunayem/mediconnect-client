"use client";

import { ArrowRight, XCircle } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { PageBanner } from "@/components/PageBanner";
import { apiFetch } from "@/lib/api";

function PaymentFailContent() {
  const searchParams = useSearchParams();
  const appointmentId = searchParams.get("appointment_id") || "";
  const sessionId = searchParams.get("session_id") || "";

  useEffect(() => {
    if (appointmentId) {
      apiFetch("/payments/mark-failed", {
        method: "POST",
        body: JSON.stringify({ appointmentId, sessionId: sessionId || undefined }),
      }).catch(() => {});
    }
  }, [appointmentId, sessionId]);

  return (
    <main className="flex flex-1 flex-col bg-[#FFFFFF] dark:bg-[#0B0D12]">
      <PageBanner
        eyebrow="STRIPE CHECKOUT"
        title="Payment failed"
        subtitle="Your card was not charged. You can safely retry checkout from your Patient Dashboard."
      />
      <section className="mx-auto w-full max-w-[600px] flex-1 px-4 py-12 sm:px-6">
        <div className="mc-bento-shell">
          <div className="rounded-[22px] border border-[#E6E6E3] bg-white p-8 text-center dark:border-slate-800 dark:bg-[#11141B]">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-rose-600">
              <XCircle className="h-8 w-8" />
            </span>
            <h2 className="mt-4 text-xl font-medium text-[#0D0D0D] dark:text-white">
              Transaction could not be completed
            </h2>
            <p className="mt-2 text-sm text-[#61625E]">
              Please verify your card details or try again using a different payment
              method.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                href="/dashboard/patient"
                className="inline-flex items-center gap-2 rounded-full bg-[#1256D8] px-6 py-3 text-xs font-medium text-white transition hover:bg-[#0D46B8]"
              >
                Retry from Dashboard <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/contact"
                className="mc-mini-pill px-5 py-2.5 text-xs font-medium"
              >
                Contact Support
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function PaymentFailPage() {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 flex-col bg-[#FFFFFF]">
          <PageBanner eyebrow="STRIPE CHECKOUT" title="Payment failed" />
        </main>
      }
    >
      <PaymentFailContent />
    </Suspense>
  );
}
