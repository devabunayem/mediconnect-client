"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  Bookmark,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  FileText,
  MessageSquareHeart,
  Star,
  X,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { PageBanner } from "@/components/PageBanner";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";
import { downloadConsultationInvoice } from "@/lib/invoice";
import type { Appointment, AuthUser } from "@/types/auth";

type PatientTab = "overview" | "appointments" | "saved";

const STATUS_COLORS: Record<string, string> = {
  Pending: "#F59E0B",
  Confirmed: "#1256D8",
  "In-Progress": "#0EA5E9",
  Completed: "#10B981",
  Cancelled: "#94A3B8",
};

export default function PatientDashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<PatientTab>("overview");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [allDoctors, setAllDoctors] = useState<AuthUser[]>([]);
  const [fetching, setFetching] = useState(true);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [payingId, setPayingId] = useState<string | null>(null);

  // Feedback modal state
  const [feedbackTarget, setFeedbackTarget] = useState<Appointment | null>(null);
  const [ratingValue, setRatingValue] = useState(5);
  const [commentValue, setCommentValue] = useState("");
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  const loadData = useCallback(async () => {
    try {
      await apiFetch("/payments/sync-pending", { method: "POST" }).catch(() => {});
      const [aptRes, docRes] = await Promise.all([
        apiFetch<{ success: boolean; appointments: Appointment[] }>("/appointments"),
        apiFetch<{ success: boolean; doctors: AuthUser[] }>("/doctors?limit=50"),
      ]);
      setAppointments(aptRes.appointments || []);
      setAllDoctors(docRes.doctors || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load dashboard");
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
        loadData();
      }
    }
  }, [user, loading, router, loadData]);

  const savedDoctors = useMemo(() => {
    const ids = new Set((user?.savedSpecialists || []).map(String));
    return allDoctors.filter((d) => ids.has(String(d._id)));
  }, [allDoctors, user?.savedSpecialists]);

  const stats = useMemo(() => {
    const upcoming = appointments.filter(
      (a) => a.status === "Pending" || a.status === "Confirmed" || a.status === "In-Progress"
    ).length;
    const completed = appointments.filter((a) => a.status === "Completed").length;
    const unpaid = appointments.filter(
      (a) => a.status === "Pending" && a.paymentStatus === "Unpaid"
    ).length;
    const totalSpent = appointments
      .filter((a) => a.paymentStatus === "Paid")
      .reduce((sum, a) => sum + (a.consultationFee || 0), 0);
    return { upcoming, completed, unpaid, totalSpent };
  }, [appointments]);

  const statusChartData = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const a of appointments) {
      counts[a.status] = (counts[a.status] || 0) + 1;
    }
    return Object.entries(counts).map(([name, value]) => ({
      name,
      value,
      color: STATUS_COLORS[name] || "#1256D8",
    }));
  }, [appointments]);

  const spendChartData = useMemo(() => {
    const byMonth: Record<string, number> = {};
    for (const a of appointments) {
      const m = a.date.slice(0, 7);
      byMonth[m] = (byMonth[m] || 0) + (a.paymentStatus === "Paid" ? a.consultationFee : 0);
    }
    return Object.entries(byMonth)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, amount]) => ({ month, amount }));
  }, [appointments]);

  const filteredAppointments = useMemo(() => {
    if (statusFilter === "All") return appointments;
    return appointments.filter((a) => a.status === statusFilter);
  }, [appointments, statusFilter]);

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
      if (res.url) window.location.href = res.url;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Payment failed");
    } finally {
      setPayingId(null);
    }
  };

  const handleCancel = async (id: string) => {
    try {
      await apiFetch(`/appointments/${id}/cancel`, { method: "PATCH" });
      toast.success("Appointment cancelled");
      setConfirmCancelId(null);
      loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Cancel failed");
    }
  };

  const openFeedback = (apt: Appointment) => {
    setFeedbackTarget(apt);
    setRatingValue(apt.patientFeedback?.rating || 5);
    setCommentValue(apt.patientFeedback?.comment || "");
  };

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackTarget) return;
    setSubmittingFeedback(true);
    try {
      await apiFetch(`/appointments/${feedbackTarget._id}/feedback`, {
        method: "POST",
        body: JSON.stringify({
          rating: ratingValue,
          comment: commentValue.trim() || undefined,
        }),
      });
      toast.success("Review submitted — thank you!");
      setFeedbackTarget(null);
      loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not submit feedback");
    } finally {
      setSubmittingFeedback(false);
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
        title={user.name}
        subtitle="Manage bookings, payments, reviews, and invoices."
      >
        <div className="flex max-w-full flex-nowrap items-center justify-center gap-1.5 overflow-x-auto px-1 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {(
            [
              { id: "overview", label: "Overview" },
              { id: "appointments", label: `Appointments (${appointments.length})` },
              { id: "saved", label: `Saved (${savedDoctors.length})` },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`relative z-10 shrink-0 rounded-full px-4 py-2 text-xs font-medium transition-colors sm:px-5 ${
                  active
                    ? "text-[#0D0D0D]"
                    : "border border-white/25 bg-white/15 text-white hover:bg-white/25"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="patient-tab-pill"
                    transition={{ type: "spring", stiffness: 440, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-full bg-white shadow-[0_6px_18px_rgba(13,13,13,0.14)]"
                  />
                )}
                {item.label}
              </button>
            );
          })}
        </div>
      </PageBanner>

      <section className="mx-auto w-full max-w-[1160px] flex-1 px-4 py-10 sm:px-6 lg:px-8">
        {fetching ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="mc-skeleton h-28 rounded-[22px]" />
            ))}
          </div>
        ) : tab === "overview" ? (
          <div key="overview" className="mc-dash-panel space-y-6">
            {/* KPI Strip */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[
                { label: "Upcoming", value: stats.upcoming, accent: "text-[#1256D8]" },
                { label: "Completed", value: stats.completed, accent: "text-emerald-600" },
                { label: "Pending Pay", value: stats.unpaid, accent: "text-amber-600" },
                { label: "Total Paid", value: `$${stats.totalSpent}`, accent: "text-[#0D0D0D] dark:text-white" },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="mc-bento-card p-5 transition hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(13,13,13,0.06)]"
                >
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#939390]">
                    {kpi.label}
                  </p>
                  <p className={`mt-2 text-3xl font-medium tracking-[-0.04em] ${kpi.accent}`}>
                    {kpi.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Charts Row */}
            <div className="grid gap-4 lg:grid-cols-12">
              <div className="mc-bento-card p-6 lg:col-span-5">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#939390]">
                  BOOKING STATUS
                </p>
                {statusChartData.length === 0 ? (
                  <p className="py-14 text-center text-xs text-[#8D8E88]">
                    No appointments yet
                  </p>
                ) : (
                  <div className="mt-4 h-[210px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={statusChartData}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={52}
                          outerRadius={80}
                          paddingAngle={4}
                        >
                          {statusChartData.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
                <div className="mt-2 flex flex-wrap justify-center gap-3 text-[11px] text-[#61625E]">
                  {statusChartData.map((s) => (
                    <span key={s.name} className="inline-flex items-center gap-1.5">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: s.color }}
                      />
                      {s.name} ({s.value})
                    </span>
                  ))}
                </div>
              </div>

              <div className="mc-bento-card p-6 lg:col-span-7">
                <div className="flex items-center justify-between">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#939390]">
                    MONTHLY PAYMENTS (USD)
                  </p>
                  <Link
                    href="/doctors"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#1256D8] hover:underline"
                  >
                    Book new <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                {spendChartData.length === 0 ? (
                  <p className="py-14 text-center text-xs text-[#8D8E88]">
                    Complete a consultation payment to view spend trend
                  </p>
                ) : (
                  <div className="mt-4 h-[230px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={spendChartData}>
                        <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#7A7B76" }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 11, fill: "#7A7B76" }} axisLine={false} tickLine={false} />
                        <Tooltip />
                        <Bar dataKey="amount" fill="#1256D8" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : tab === "appointments" ? (
          <div key="appointments" className="mc-dash-panel space-y-5">
            {/* Compact Status Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {["All", "Pending", "Confirmed", "In-Progress", "Completed", "Cancelled"].map(
                (s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStatusFilter(s)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                      statusFilter === s
                        ? "border-[#1256D8] bg-[#1256D8] text-white"
                        : "border-[#E6E6E3] bg-white text-[#61625E] hover:border-[#1256D8] hover:text-[#1256D8]"
                    }`}
                  >
                    {s}
                  </button>
                )
              )}
            </div>

            {filteredAppointments.length === 0 ? (
              <div className="mc-bento-card p-12 text-center">
                <p className="text-sm text-[#61625E]">No matching appointments.</p>
                <Link
                  href="/doctors"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#1256D8] px-5 py-2.5 text-xs font-medium text-white"
                >
                  Find Specialists <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredAppointments.map((apt) => {
                  const doctor =
                    apt.doctorId && typeof apt.doctorId === "object"
                      ? apt.doctorId
                      : { name: "Specialist", department: "Care" };
                  return (
                    <div
                      key={apt._id}
                      className="mc-bento-card flex flex-col justify-between gap-4 p-5 transition hover:border-[#1256D8]/30 lg:flex-row lg:items-center"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-semibold text-[#0D0D0D] dark:text-white">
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
                            {apt.paymentStatus} · ${apt.consultationFee}
                          </span>
                        </div>

                        <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-[#61625E] dark:text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5 text-[#1256D8]" />
                            {apt.date}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-[#1256D8]" />
                            {apt.startTime}–{apt.endTime} · {apt.mode}
                          </span>
                        </div>

                        {apt.prescription && (
                          <p className="mt-2.5 inline-flex items-center gap-1.5 rounded-xl border border-[#DCE5F9] bg-[#F3F6FD] px-3 py-1.5 text-xs text-[#0D0D0D]">
                            <FileText className="h-3.5 w-3.5 text-[#1256D8]" />
                            {apt.prescription}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {apt.status === "Pending" && apt.paymentStatus === "Unpaid" && (
                          <button
                            type="button"
                            disabled={payingId === apt._id}
                            onClick={() => handlePayNow(apt._id)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#1256D8] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#0D46B8] disabled:opacity-60"
                          >
                            <CreditCard className="h-3.5 w-3.5" />
                            {payingId === apt._id ? "Redirecting..." : "Pay Now"}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            downloadConsultationInvoice(apt, user.name, user.email)
                          }
                          className="mc-mini-pill inline-flex items-center gap-1 px-3.5 py-2 text-xs font-medium transition hover:border-[#1256D8] hover:text-[#1256D8]"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Invoice
                        </button>

                        {apt.status === "Completed" && (
                          <button
                            type="button"
                            onClick={() => openFeedback(apt)}
                            className="inline-flex items-center gap-1 rounded-full bg-[#0D0D0D] px-3.5 py-2 text-xs font-medium text-white transition hover:bg-[#1256D8]"
                          >
                            <MessageSquareHeart className="h-3.5 w-3.5" />
                            {apt.patientFeedback ? `${apt.patientFeedback.rating}★ Edit` : "Rate"}
                          </button>
                        )}

                        {apt.status === "Pending" &&
                          (confirmCancelId === apt._id ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleCancel(apt._id)}
                                className="rounded-full bg-rose-600 px-3.5 py-2 text-xs font-medium text-white"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmCancelId(null)}
                                className="mc-mini-pill py-2"
                              >
                                Keep
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmCancelId(apt._id)}
                              className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-white px-3.5 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Cancel
                            </button>
                          ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div key="saved" className="mc-dash-panel">
            {savedDoctors.length === 0 ? (
              <div className="mc-bento-card p-12 text-center">
                <Bookmark className="mx-auto h-6 w-6 text-[#939390]" />
                <p className="mt-3 text-sm text-[#61625E]">No saved specialists yet.</p>
                <Link
                  href="/doctors"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#1256D8] px-5 py-2.5 text-xs font-medium text-white"
                >
                  Explore Specialists <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {savedDoctors.map((doc) => (
                  <Link
                    key={doc._id}
                    href={`/doctors/${doc._id}`}
                    className="mc-bento-card flex flex-col justify-between p-5 transition hover:-translate-y-0.5 hover:border-[#1256D8]/40"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-[#1256D8]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#1256D8]">
                          {doc.department}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#0D0D0D] dark:text-white">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                          {doc.averageRating ? doc.averageRating.toFixed(1) : "New"}
                        </span>
                      </div>
                      <h3 className="mt-3 flex items-center gap-1.5 text-base font-semibold text-[#0D0D0D] dark:text-white">
                        {doc.name}
                        {doc.isVerified && (
                          <CheckCircle2 className="h-4 w-4 text-[#1256D8]" />
                        )}
                      </h3>
                      <p className="mt-1 text-xs text-[#61625E]">
                        {doc.clinicAffiliation} · ${doc.consultationFee ?? 0}
                      </p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[#1256D8]">
                      Book slot <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Interactive Rating & Feedback Modal */}
      {feedbackTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleSubmitFeedback}
            className="mc-dash-panel w-full max-w-md rounded-[24px] bg-white p-6 shadow-[0_24px_70px_rgba(0,0,0,0.22)] dark:bg-[#11141B]"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-[#0D0D0D] dark:text-white">
                Rate Your Consultation
              </h3>
              <button
                type="button"
                onClick={() => setFeedbackTarget(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F4F4F1] text-[#61625E] hover:text-[#0D0D0D]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 flex items-center justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRatingValue(star)}
                  className="transition hover:scale-110"
                >
                  <Star
                    className={`h-8 w-8 ${
                      star <= ratingValue
                        ? "fill-amber-400 text-amber-400"
                        : "text-[#D4D5D0]"
                    }`}
                  />
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              value={commentValue}
              onChange={(e) => setCommentValue(e.target.value)}
              placeholder="Share a quick review (optional)..."
              className="mt-5 w-full rounded-2xl border border-[#E6E6E3] bg-[#FAF9F7] px-4 py-3 text-sm outline-none focus:border-[#1256D8] focus:bg-white dark:border-slate-700 dark:bg-slate-900"
            />

            <button
              type="submit"
              disabled={submittingFeedback}
              className="mt-5 w-full rounded-full bg-[#1256D8] py-3 text-xs font-medium text-white transition hover:bg-[#0D46B8] disabled:opacity-60"
            >
              {submittingFeedback ? "Submitting..." : "Submit Review"}
            </button>
          </form>
        </div>
      )}
    </main>
  );
}
