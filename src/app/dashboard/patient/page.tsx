"use client";

import { Calendar, Clock, CreditCard, FileText, Star, XCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { PageBanner } from "@/components/PageBanner";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";
import type { Appointment } from "@/types/auth";

export default function PatientDashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [fetching, setFetching] = useState(true);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [payingId, setPayingId] = useState<string | null>(null);

  const loadAppointments = useCallback(async () => {
    try {
      const res = await apiFetch<{ success: boolean; appointments: Appointment[] }>(
        "/appointments"
      );
      setAppointments(res.appointments || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load appointments");
    } finally {
      setFetching(false);
    }
  }, []);

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push("/login");
      } else if (user.role !== "patient" && user.role !== "admin") {
        router.push(`/dashboard/${user.role}`);
      } else {
        loadAppointments();
      }
    }
  }, [user, loading, router, loadAppointments]);

  const handlePayNow = async (appointmentId: string) => {
    setPayingId(appointmentId);
    try {
      const res = await apiFetch<{ success: boolean; url: string }>(
        "/payments/create-checkout-session",
        {
          method: "POST",
          body: JSON.stringify({ appointmentId }),
        }
      );
      if (res.url) {
        window.location.href = res.url;
      } else {
        toast.error("Could not start Stripe checkout session");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Payment initiation failed");
    } finally {
      setPayingId(null);
    }
  };

  const handleCancel = async (id: string) => {
    try {
      await apiFetch(`/appointments/${id}/cancel`, { method: "PATCH" });
      toast.success("Appointment cancelled");
      setConfirmCancelId(null);
      loadAppointments();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Cancel failed");
    }
  };

  if (loading || !user) {
    return (
      <main className="flex flex-1 flex-col bg-[#FFFFFF]">
        <PageBanner eyebrow="PATIENT PORTAL" title="Loading workspace..." />
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col bg-[#FFFFFF] dark:bg-[#0B0D12]">
      <PageBanner
        eyebrow="PATIENT WORKSPACE"
        title={`Welcome, ${user.name}`}
        mutedTitle="My Appointments & Care"
        subtitle="Track consultations, payment status, digital prescriptions, and manage bookings."
      >
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/doctors" className="mc-pill mc-white">
            Book New Specialist
          </Link>
          <Link href="/ai-assistant" className="mc-pill mc-glass">
            AI Health Assistant
          </Link>
        </div>
      </PageBanner>

      <section className="mx-auto w-full max-w-[1160px] flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mc-bento-shell">
          <div className="mc-bento-card p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEFEB] pb-4 dark:border-slate-800">
              <div>
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#939390]">
                  CONSULTATION QUEUE
                </span>
                <h2 className="mt-1 text-xl font-medium text-[#0D0D0D] dark:text-white">
                  My Appointments ({appointments.length})
                </h2>
              </div>
              <span className="mc-mini-pill">Real-time Sync</span>
            </div>

            {fetching ? (
              <div className="mt-6 h-40 animate-pulse rounded-2xl bg-[#F7F7F5]" />
            ) : appointments.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-[#E6E6E3] p-12 text-center text-sm text-[#61625E]">
                You have no appointments yet. Browse specialists to book your first
                consultation.
              </div>
            ) : (
              <div className="mt-6 space-y-3">
                {appointments.map((apt) => {
                  const doctor =
                    typeof apt.doctorId === "object"
                      ? apt.doctorId
                      : { name: "Specialist" };
                  return (
                    <div
                      key={apt._id}
                      className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E6E6E3] bg-[#F7F7F5]/60 p-5 sm:flex-row sm:items-center dark:border-slate-700 dark:bg-slate-800/40"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-medium text-[#0D0D0D] dark:text-white">
                            {doctor.name}
                          </h3>
                          <span className="mc-mini-pill">{apt.status}</span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              apt.paymentStatus === "Paid"
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {apt.paymentStatus} (${apt.consultationFee})
                          </span>
                        </div>

                        <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-[#61625E] dark:text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5 text-[#1256D8]" />
                            {apt.date}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-[#1256D8]" />
                            {apt.startTime} - {apt.endTime} ({apt.mode})
                          </span>
                        </div>

                        {apt.prescription && (
                          <p className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-[#E6E6E3] bg-white px-3 py-1.5 text-xs text-[#0D0D0D]">
                            <FileText className="h-3.5 w-3.5 text-[#1256D8]" />
                            Prescription: {apt.prescription}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {apt.status === "Pending" && apt.paymentStatus === "Unpaid" && (
                          <button
                            type="button"
                            disabled={payingId === apt._id}
                            onClick={() => handlePayNow(apt._id)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#1256D8] px-4 py-1.5 text-xs font-medium text-white transition hover:bg-[#0D46B8] disabled:opacity-60"
                          >
                            <CreditCard className="h-3.5 w-3.5" />
                            {payingId === apt._id
                              ? "Redirecting..."
                              : `Pay Now ($${apt.consultationFee})`}
                          </button>
                        )}

                        {apt.status === "Pending" &&
                          (confirmCancelId === apt._id ? (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleCancel(apt._id)}
                                className="rounded-full bg-rose-600 px-3.5 py-1.5 text-xs font-medium text-white"
                              >
                                Confirm Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmCancelId(null)}
                                className="mc-mini-pill"
                              >
                                Keep
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmCancelId(apt._id)}
                              className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-white px-3.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Cancel
                            </button>
                          ))}

                        {apt.status === "Completed" && (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#1256D8]">
                            <Star className="h-3.5 w-3.5" />
                            Completed
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
