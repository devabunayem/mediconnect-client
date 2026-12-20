"use client";

import { ArrowRight, CheckCircle2, Loader2, XCircle } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { PageBanner } from "@/components/PageBanner";
import { apiFetch } from "@/lib/api";

interface VerifiedPaymentResult {
  paid: boolean;
  payment?: {
    transactionId: string;
    amount: number;
    currency: string;
    status: string;
    paidAt?: string;
  };
  appointment?: {
    _id: string;
    date: string;
    startTime: string;
    endTime: string;
    mode: string;
    status: string;
    doctorId?: { name?: string; department?: string; clinicAffiliation?: string };
  };
}

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id") || "";
  const [status, setStatus] = useState<"loading" | "paid" | "error">("loading");
  const [errorMsg, setErrorMsg] = useState("");
  const [result, setResult] = useState<VerifiedPaymentResult | null>(null);

  useEffect(() => {
    let active = true;
    async function verify() {
      if (!sessionId) {
        setStatus("error");
        setErrorMsg("Missing Stripe session ID in callback URL.");
        return;
      }
      try {
        const res = await apiFetch<{
          success: boolean;
          paid: boolean;
          payment: VerifiedPaymentResult["payment"];
          appointment: VerifiedPaymentResult["appointment"];
        }>(`/payments/verify-session/${encodeURIComponent(sessionId)}`);
        if (!active) return;
        setResult(res);
        setStatus(res.paid ? "paid" : "error");
        if (!res.paid) {
          setErrorMsg("Payment has not been completed yet.");
        }
      } catch (err) {
        if (!active) return;
        setStatus("error");
        setErrorMsg(err instanceof Error ? err.message : "Payment verification failed");
      }
    }
    verify();
    return () => {
      active = false;
    };
  }, [sessionId]);

  return (
    <main className="flex flex-1 flex-col bg-[#FFFFFF] dark:bg-[#0B0D12]">
      <PageBanner
        eyebrow="STRIPE CHECKOUT"
        title={
          status === "loading"
            ? "Verifying your payment..."
            : status === "paid"
              ? "Payment confirmed"
              : "Verification needed"
        }
        subtitle={
          status === "paid"
            ? "Your specialist consultation slot is now confirmed and locked in."
            : "Checking your transaction status securely with Stripe."
        }
      />

      <section className="mx-auto w-full max-w-[680px] flex-1 px-4 py-12 sm:px-6">
        <div className="mc-bento-shell">
          <div className="rounded-[22px] border border-[#E6E6E3] bg-white p-7 text-center sm:p-9 dark:border-slate-800 dark:bg-[#11141B]">
            {status === "loading" && (
              <div className="py-6">
                <Loader2 className="mx-auto h-10 w-10 animate-spin text-[#1256D8]" />
                <p className="mt-4 text-sm text-[#61625E]">
                  Confirming payment with Stripe...
                </p>
              </div>
            )}

            {status === "paid" && result && (
              <>
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <CheckCircle2 className="h-8 w-8" />
                </span>
                <h2 className="mt-4 text-2xl font-medium tracking-[-0.03em] text-[#0D0D0D] dark:text-white">
                  Booking Confirmed &amp; Paid
                </h2>
                <p className="mt-1.5 text-sm text-[#61625E]">
                  Your receipt has been saved to your MediConnect account.
                </p>

                <div className="mt-6 space-y-2.5 rounded-2xl border border-[#EFEFEB] bg-[#FAF9F7] p-5 text-left text-xs sm:text-sm dark:border-slate-800 dark:bg-slate-900/60">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#61625E]">Specialist</span>
                    <span className="font-semibold text-[#0D0D0D] dark:text-white">
                      {result.appointment?.doctorId?.name || "Verified Specialist"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#61625E]">Schedule</span>
                    <span className="font-medium text-[#0D0D0D] dark:text-white">
                      {result.appointment?.date} · {result.appointment?.startTime}–
                      {result.appointment?.endTime} ({result.appointment?.mode})
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#61625E]">Amount Paid</span>
                    <span className="font-semibold text-emerald-700">
                      ${result.payment?.amount ?? 0} USD
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#61625E]">Status</span>
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                      {result.appointment?.status || "Confirmed"} · Paid
                    </span>
                  </div>
                  <div className="border-t border-[#E6E6E3] pt-2.5 dark:border-slate-700">
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-[#939390]">
                      Transaction ID
                    </span>
                    <span className="mt-0.5 block break-all font-mono text-[11px] text-[#4A4B47] dark:text-slate-300">
                      {result.payment?.transactionId}
                    </span>
                  </div>
                </div>

                <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                  <Link
                    href="/dashboard/patient"
                    className="inline-flex items-center gap-2 rounded-full bg-[#1256D8] px-6 py-3 text-xs font-medium text-white transition hover:bg-[#0D46B8]"
                  >
                    Go to Patient Dashboard <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/doctors"
                    className="mc-mini-pill px-5 py-2.5 text-xs font-medium"
                  >
                    Browse Specialists
                  </Link>
                </div>
              </>
            )}

            {status === "error" && (
              <>
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-rose-600">
                  <XCircle className="h-8 w-8" />
                </span>
                <h2 className="mt-4 text-xl font-medium text-[#0D0D0D] dark:text-white">
                  Could not verify payment
                </h2>
                <p className="mt-2 text-sm text-[#61625E]">{errorMsg}</p>
                <div className="mt-6 flex justify-center gap-3">
                  <Link
                    href="/dashboard/patient"
                    className="rounded-full bg-[#0D0D0D] px-6 py-2.5 text-xs font-medium text-white transition hover:bg-[#1256D8]"
                  >
                    Return to Dashboard
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 flex-col bg-[#FFFFFF]">
          <PageBanner eyebrow="STRIPE CHECKOUT" title="Verifying payment..." />
        </main>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
