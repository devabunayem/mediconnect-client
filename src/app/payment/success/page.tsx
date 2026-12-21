"use client";

import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Loader2,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { PageBanner } from "@/components/PageBanner";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";
import { downloadConsultationInvoice } from "@/lib/invoice";
import type { Appointment } from "@/types/auth";

interface VerifiedPaymentResult {
  paid: boolean;
  payment?: {
    transactionId: string;
    amount: number;
    currency: string;
    status: string;
    paidAt?: string;
  };
  appointment?: Appointment;
}

function PaymentSuccessContent() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id") || "";
  const [status, setStatus] = useState<"loading" | "paid" | "error">("loading");
  const [errorMsg, setErrorMsg] = useState("");
  const [result, setResult] = useState<VerifiedPaymentResult | null>(null);

  useEffect(() => {
    let active = true;
    let timer: number | undefined;
    const MAX_ATTEMPTS = 8;

    async function checkWebhookStatus(attempt = 0) {
      if (!sessionId) {
        setStatus("error");
        setErrorMsg("Missing Stripe session ID in callback URL.");
        return;
      }
      try {
        const res = await apiFetch<{
          success: boolean;
          paid: boolean;
          pendingWebhook?: boolean;
          payment: VerifiedPaymentResult["payment"];
          appointment: Appointment;
        }>(`/payments/verify-session/${encodeURIComponent(sessionId)}`);
        if (!active) return;
        setResult(res);
        if (res.paid) {
          setStatus("paid");
          return;
        }
        if (res.pendingWebhook && attempt < MAX_ATTEMPTS) {
          timer = window.setTimeout(() => checkWebhookStatus(attempt + 1), 1500);
          return;
        }
        setStatus("error");
        setErrorMsg(
          "Waiting for Stripe webhook confirmation. Please check your dashboard shortly."
        );
      } catch (err) {
        if (!active) return;
        setStatus("error");
        setErrorMsg(err instanceof Error ? err.message : "Payment verification failed");
      }
    }
    checkWebhookStatus();
    return () => {
      active = false;
      if (timer) window.clearTimeout(timer);
    };
  }, [sessionId]);

  const doctorObj =
    result?.appointment?.doctorId &&
    typeof result.appointment.doctorId === "object"
      ? result.appointment.doctorId
      : { name: "Verified Specialist", department: "Specialist Care" };

  return (
    <main className="flex flex-1 flex-col bg-[#FFFFFF] dark:bg-[#0B0D12]">
      <PageBanner
        eyebrow="PAYMENT CONFIRMED"
        title={
          status === "loading"
            ? "Verifying your payment..."
            : status === "paid"
              ? "Welcome to your care session"
              : "Verification needed"
        }
        subtitle={
          status === "paid"
            ? "Your payment succeeded and your specialist appointment is officially confirmed."
            : "Checking your transaction status securely with Stripe."
        }
      />

      <section className="mx-auto w-full max-w-[700px] flex-1 px-4 py-12 sm:px-6">
        <div className="mc-bento-shell">
          <div className="mc-dash-panel rounded-[24px] border border-[#E6E6E3] bg-white p-7 text-center sm:p-10 dark:border-slate-800 dark:bg-[#11141B]">
            {status === "loading" && (
              <div className="py-10">
                <Loader2 className="mx-auto h-10 w-10 animate-spin text-[#1256D8]" />
                <p className="mt-4 text-sm text-[#61625E]">
                  Confirming payment with Stripe...
                </p>
              </div>
            )}

            {status === "paid" && result && result.appointment && (
              <>
                <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 ring-8 ring-emerald-50/70">
                  <CheckCircle2 className="h-10 w-10 text-emerald-600" />
                </div>

                <span className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#1256D8]/10 px-3.5 py-1 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[#1256D8]">
                  <Sparkles className="h-3.5 w-3.5" />
                  Booking Confirmed
                </span>

                <h2 className="mt-3 text-2xl font-medium tracking-[-0.03em] text-[#0D0D0D] sm:text-3xl dark:text-white">
                  Thank you{user?.name ? `, ${user.name.split(" ")[0]}` : ""}!
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-[#61625E] dark:text-slate-400">
                  Your consultation with{" "}
                  <strong className="font-semibold text-[#0D0D0D] dark:text-white">
                    {doctorObj.name}
                  </strong>{" "}
                  is locked in and receipt has been saved to your account.
                </p>

                <div className="mt-7 space-y-3 rounded-2xl border border-[#EFEFEB] bg-[#FAF9F7] p-5 text-left text-xs sm:text-sm dark:border-slate-800 dark:bg-slate-900/60">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#61625E]">Specialist</span>
                    <span className="font-semibold text-[#0D0D0D] dark:text-white">
                      {doctorObj.name} ({doctorObj.department || "Specialist"})
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-[#61625E]">
                      <Calendar className="h-3.5 w-3.5 text-[#1256D8]" />
                      Date
                    </span>
                    <span className="font-medium text-[#0D0D0D] dark:text-white">
                      {result.appointment.date}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-[#61625E]">
                      <Clock className="h-3.5 w-3.5 text-[#1256D8]" />
                      Time &amp; Format
                    </span>
                    <span className="font-medium text-[#0D0D0D] dark:text-white">
                      {result.appointment.startTime}–{result.appointment.endTime} ·{" "}
                      {result.appointment.mode}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#61625E]">Amount Paid</span>
                    <span className="font-semibold text-emerald-700">
                      ${result.payment?.amount ?? result.appointment.consultationFee} USD
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-[#61625E]">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                      Status
                    </span>
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                      Confirmed · Paid
                    </span>
                  </div>
                  <div className="border-t border-[#E6E6E3] pt-2.5 dark:border-slate-700">
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-[#939390]">
                      Stripe Transaction ID
                    </span>
                    <span className="mt-0.5 block break-all font-mono text-[11px] text-[#4A4B47] dark:text-slate-300">
                      {result.payment?.transactionId}
                    </span>
                  </div>
                </div>

                <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={() =>
                      downloadConsultationInvoice(
                        result.appointment!,
                        user?.name || "Patient",
                        user?.email || ""
                      )
                    }
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#E6E6E3] bg-white px-6 py-3 text-xs font-medium text-[#0D0D0D] transition hover:border-[#1256D8] hover:text-[#1256D8] sm:w-auto"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download PDF Invoice
                  </button>
                  <Link
                    href="/dashboard/patient"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1256D8] px-6 py-3 text-xs font-medium text-white transition hover:bg-[#0D46B8] sm:w-auto"
                  >
                    Go to Patient Dashboard <ArrowRight className="h-3.5 w-3.5" />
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
          <PageBanner eyebrow="PAYMENT CONFIRMED" title="Verifying payment..." />
        </main>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
