"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Bookmark,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  History,
  LayoutDashboard,
  MessageSquareHeart,
  Receipt,
  Sparkles,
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
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/DashboardShell";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";
import { downloadConsultationInvoice } from "@/lib/invoice";
import type { Appointment, AuthUser } from "@/types/auth";

type PatientTab =
  | "overview"
  | "appointments"
  | "payments"
  | "saved"
  | "recent"
  | "suggestions";

const STATUS_DOT: Record<string, string> = {
  Confirmed: "bg-[#1256D8]",
  Pending: "bg-amber-500",
  "In-Progress": "bg-indigo-500",
  Completed: "bg-emerald-600",
  Cancelled: "bg-zinc-400",
};

const QUICK_AI_PROMPTS = [
  "Persistent headache for 3 days",
  "Chest discomfort and fatigue",
  "Skin rash or itching",
  "Child fever and sore throat",
];

function DoctorCard({ doctor }: { doctor: AuthUser }) {
  return (
    <Link
      href={`/doctors/${doctor._id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-black/[0.08] bg-white transition-colors hover:border-[#1256D8]/40 dark:border-white/[0.08] dark:bg-[#141923]"
    >
      <div className="relative aspect-[4/3.5] w-full overflow-hidden bg-[#1256D8]">
        {doctor.profileImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={doctor.profileImage}
            alt={doctor.name}
            loading="lazy"
            className="h-full w-full object-cover object-bottom transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-2xl font-medium text-white">
            {doctor.name.slice(0, 2).toUpperCase()}
          </div>
        )}
        <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-medium tabular-nums text-[#0D0D0D]">
          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
          {(doctor.averageRating ?? 0).toFixed(1)}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-[14px] font-medium text-[#0D0D0D] dark:text-white">
              {doctor.name}
            </h3>
            <p className="mt-0.5 truncate text-[12px] text-[#61625E] dark:text-slate-400">
              {doctor.department || "Specialist"}
            </p>
          </div>
          <span className="shrink-0 font-mono text-[13px] font-medium tabular-nums text-[#0D0D0D] dark:text-white">
            ${doctor.consultationFee ?? 0}
          </span>
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-black/[0.06] pt-3 text-[12px] font-medium text-[#52534E] transition-colors group-hover:text-[#1256D8] dark:border-white/[0.07] dark:text-slate-300">
          <span>Book consultation</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" strokeWidth={1.5} />
        </div>
      </div>
    </Link>
  );
}

export default function PatientDashboardPage() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<PatientTab>("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [allDoctors, setAllDoctors] = useState<AuthUser[]>([]);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [fetching, setFetching] = useState(true);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [payingId, setPayingId] = useState<string | null>(null);

  // Feedback modal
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
      try {
        const raw = localStorage.getItem("mediconnect_recently_viewed_v1");
        setRecentIds(raw ? (JSON.parse(raw) as string[]) : []);
      } catch {
        setRecentIds([]);
      }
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
        const interval = window.setInterval(() => {
          if (document.visibilityState === "visible") {
            loadData();
          }
        }, 15000);
        return () => window.clearInterval(interval);
      }
    }
  }, [user, loading, router, loadData]);

  const query = searchQuery.trim().toLowerCase();

  const savedDoctors = useMemo(() => {
    const ids = new Set((user?.savedSpecialists || []).map(String));
    return allDoctors
      .filter((d) => ids.has(String(d._id)))
      .filter(
        (d) =>
          !query ||
          d.name.toLowerCase().includes(query) ||
          (d.department || "").toLowerCase().includes(query)
      );
  }, [allDoctors, user?.savedSpecialists, query]);

  const recentDoctors = useMemo(() => {
    const byId = new Map(allDoctors.map((d) => [String(d._id), d]));
    return recentIds
      .map((id) => byId.get(String(id)))
      .filter((d): d is AuthUser => Boolean(d))
      .filter(
        (d) =>
          !query ||
          d.name.toLowerCase().includes(query) ||
          (d.department || "").toLowerCase().includes(query)
      );
  }, [allDoctors, recentIds, query]);

  const suggestedDoctors = useMemo(
    () =>
      [...allDoctors]
        .sort((a, b) => (b.averageRating ?? 0) - (a.averageRating ?? 0))
        .slice(0, 3),
    [allDoctors]
  );

  const stats = useMemo(() => {
    const upcoming = appointments.filter(
      (a) =>
        a.status === "Pending" ||
        a.status === "Confirmed" ||
        a.status === "In-Progress"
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

  const nextAppointment = useMemo(
    () =>
      appointments.find(
        (a) => a.status === "Confirmed" || a.status === "Pending"
      ),
    [appointments]
  );

  const statusBreakdown = useMemo(() => {
    const total = Math.max(appointments.length, 1);
    const counts: Record<string, number> = {
      Confirmed: 0,
      Pending: 0,
      Completed: 0,
      Cancelled: 0,
    };
    for (const a of appointments) {
      counts[a.status] = (counts[a.status] || 0) + 1;
    }
    return Object.entries(counts)
      .filter(([, count]) => count > 0)
      .map(([name, count]) => ({
        name,
        count,
        pct: Math.round((count / total) * 100),
      }));
  }, [appointments]);

  const spendChartData = useMemo(() => {
    const byMonth: Record<string, number> = {};
    for (const a of appointments) {
      const m = a.date.slice(0, 7);
      byMonth[m] =
        (byMonth[m] || 0) +
        (a.paymentStatus === "Paid" ? a.consultationFee : 0);
    }
    return Object.entries(byMonth)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, amount]) => ({ month, amount }));
  }, [appointments]);

  const filteredAppointments = useMemo(() => {
    return appointments.filter((a) => {
      const matchesStatus = statusFilter === "All" || a.status === statusFilter;
      const docName =
        typeof a.doctorId === "object" ? a.doctorId?.name || "" : "";
      const dept =
        typeof a.doctorId === "object" ? a.doctorId?.department || "" : "";
      const matchesQuery =
        !query ||
        docName.toLowerCase().includes(query) ||
        dept.toLowerCase().includes(query) ||
        a.date.includes(query) ||
        a.status.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  }, [appointments, statusFilter, query]);

  const filteredPayments = useMemo(() => {
    return appointments.filter((a) => {
      const docName =
        typeof a.doctorId === "object" ? a.doctorId?.name || "" : "";
      return (
        !query ||
        docName.toLowerCase().includes(query) ||
        a.date.includes(query) ||
        a.paymentStatus.toLowerCase().includes(query)
      );
    });
  }, [appointments, query]);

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
      toast.success("Review submitted");
      setFeedbackTarget(null);
      loadData();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not submit review"
      );
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const navItems: DashboardNavItem[] = [
    { id: "overview", label: "Overview", icon: <LayoutDashboard /> },
    {
      id: "appointments",
      label: "Appointments",
      icon: <Calendar />,
      badge: appointments.length,
    },
    {
      id: "payments",
      label: "Payments",
      icon: <Receipt />,
      badge: stats.unpaid > 0 ? stats.unpaid : undefined,
    },
    {
      id: "saved",
      label: "Saved doctors",
      icon: <Bookmark />,
      badge: savedDoctors.length || undefined,
    },
    {
      id: "recent",
      label: "Recently viewed",
      icon: <History />,
      badge: recentDoctors.length || undefined,
    },
    { id: "suggestions", label: "Care suggestions", icon: <Sparkles /> },
  ];

  if (loading || !user) {
    return (
      <main className="flex min-h-screen flex-1 items-center justify-center bg-[#F7F7F5]">
        <div className="mc-skeleton h-10 w-44 rounded-lg" />
      </main>
    );
  }

  return (
    <>
      <DashboardShell
        roleLabel="Patient"
        title={user.name}
        user={user}
        navItems={navItems}
        activeTab={tab}
        onTabChange={(id) => setTab(id as PatientTab)}
        onLogout={() => {
          logout();
          router.push("/");
        }}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search"
        headerActions={
          <Link
            href="/doctors"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#1256D8] px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-[#0D46B8]"
          >
            Book specialist
          </Link>
        }
      >
        {fetching ? (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="mc-skeleton h-24 rounded-xl" />
              ))}
            </div>
            <div className="mc-skeleton h-64 w-full rounded-xl" />
          </div>
        ) : tab === "overview" ? (
          <div className="space-y-6">
            {/* Clean Stat Row (numbers only — zero clutter) */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[
                { label: "Upcoming visits", value: stats.upcoming },
                { label: "Completed visits", value: stats.completed },
                { label: "Pending payment", value: stats.unpaid },
                { label: "Paid total", value: `$${stats.totalSpent}` },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-black/[0.08] bg-white p-5 dark:border-white/[0.08] dark:bg-[#141923]"
                >
                  <p className="text-[12px] font-normal text-[#61625E] dark:text-slate-400">
                    {stat.label}
                  </p>
                  <p className="mt-2 font-sans text-[28px] font-medium leading-none tracking-[-0.03em] tabular-nums text-[#0D0D0D] dark:text-white">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Moment 1: Next Consultation Card */}
            {nextAppointment && (
              <div className="flex flex-col justify-between gap-4 rounded-xl border border-black/[0.08] bg-white p-5 sm:flex-row sm:items-center sm:p-6 dark:border-white/[0.08] dark:bg-[#141923]">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-[12px] font-normal text-[#61625E] dark:text-slate-400">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        STATUS_DOT[nextAppointment.status] || "bg-[#1256D8]"
                      }`}
                    />
                    Next consultation · {nextAppointment.status}
                  </p>
                  <h2 className="mt-1.5 truncate text-[18px] font-medium tracking-[-0.02em] text-[#0D0D0D] dark:text-white">
                    {nextAppointment.doctorId &&
                    typeof nextAppointment.doctorId === "object"
                      ? nextAppointment.doctorId.name
                      : "Verified specialist"}
                  </h2>
                  <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] tabular-nums text-[#52534E] dark:text-slate-300">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-[#7A7B75]" strokeWidth={1.5} />
                      {nextAppointment.date}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[#7A7B75]" strokeWidth={1.5} />
                      {nextAppointment.startTime}–{nextAppointment.endTime}
                    </span>
                    <span>{nextAppointment.mode}</span>
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap gap-2">
                  {nextAppointment.paymentStatus === "Unpaid" ? (
                    <button
                      type="button"
                      disabled={payingId === nextAppointment._id}
                      onClick={() => handlePayNow(nextAppointment._id)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#1256D8] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#0D46B8] disabled:opacity-60"
                    >
                      <CreditCard className="h-4 w-4" strokeWidth={1.5} />
                      {payingId === nextAppointment._id
                        ? "Opening..."
                        : `Pay $${nextAppointment.consultationFee}`}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        downloadConsultationInvoice(nextAppointment, user.name)
                      }
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#1256D8] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#0D46B8]"
                    >
                      <Download className="h-4 w-4" strokeWidth={1.5} />
                      Download invoice
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setTab("appointments")}
                    className="inline-flex h-9 items-center rounded-lg border border-black/[0.1] bg-white px-4 text-[13px] font-medium text-[#0D0D0D] transition-colors hover:bg-[#F7F7F5] dark:border-white/[0.12] dark:bg-slate-900 dark:text-white"
                  >
                    View all
                  </button>
                </div>
              </div>
            )}

            {/* Moment 2: Asymmetric Data Hierarchy (Wide Main Chart + Narrow Ranked List) */}
            <div className="grid gap-4 lg:grid-cols-12">
              <div className="rounded-xl border border-black/[0.08] bg-white p-5 sm:p-6 lg:col-span-8 dark:border-white/[0.08] dark:bg-[#141923]">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="text-[14px] font-medium text-[#0D0D0D] dark:text-white">
                    Monthly care spend
                  </h2>
                  <span className="font-mono text-[12px] tabular-nums text-[#7A7B75]">
                    USD
                  </span>
                </div>
                {spendChartData.length === 0 ? (
                  <p className="py-16 text-center text-[13px] text-[#7A7B75]">
                    No payments recorded yet
                  </p>
                ) : (
                  <div className="mt-4 h-[240px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={spendChartData}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke="rgba(13,13,13,0.06)"
                        />
                        <XAxis
                          dataKey="month"
                          tick={{ fontSize: 11, fill: "#7A7B75" }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          tick={{ fontSize: 11, fill: "#7A7B75" }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip />
                        <Bar
                          dataKey="amount"
                          fill="#1256D8"
                          radius={[6, 6, 0, 0]}
                          maxBarSize={44}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-black/[0.08] bg-white p-5 sm:p-6 lg:col-span-4 dark:border-white/[0.08] dark:bg-[#141923]">
                <h2 className="text-[14px] font-medium text-[#0D0D0D] dark:text-white">
                  Booking status
                </h2>
                {statusBreakdown.length === 0 ? (
                  <p className="py-12 text-center text-[13px] text-[#7A7B75]">
                    No appointments yet
                  </p>
                ) : (
                  <div className="mt-5 space-y-4">
                    {statusBreakdown.map((item) => (
                      <div key={item.name} className="space-y-1.5">
                        <div className="flex items-center justify-between text-[13px]">
                          <span className="flex items-center gap-2 text-[#52534E] dark:text-slate-300">
                            <span
                              className={`h-2 w-2 rounded-full ${
                                STATUS_DOT[item.name] || "bg-zinc-400"
                              }`}
                            />
                            {item.name}
                          </span>
                          <span className="font-mono text-[12px] tabular-nums text-[#0D0D0D] dark:text-white">
                            {item.count}
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F2F2EE] dark:bg-slate-800">
                          <div
                            className={`h-full rounded-full ${
                              STATUS_DOT[item.name] || "bg-zinc-400"
                            }`}
                            style={{ width: `${item.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : tab === "appointments" ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-nowrap items-center gap-1 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {["All", "Pending", "Confirmed", "Completed", "Cancelled"].map(
                  (status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setStatusFilter(status)}
                      className={`h-8 shrink-0 rounded-lg px-3 text-[13px] transition-colors ${
                        statusFilter === status
                          ? "bg-[#0D0D0D] font-medium text-white dark:bg-white dark:text-[#0D0D0D]"
                          : "text-[#52534E] hover:bg-black/[0.04] dark:text-slate-400"
                      }`}
                    >
                      {status}
                    </button>
                  )
                )}
              </div>
              <span className="font-mono text-[12px] tabular-nums text-[#7A7B75]">
                {filteredAppointments.length} total
              </span>
            </div>

            {filteredAppointments.length === 0 ? (
              <div className="rounded-xl border border-black/[0.08] bg-white p-12 text-center dark:border-white/[0.08] dark:bg-[#141923]">
                <p className="text-[14px] font-medium text-[#0D0D0D] dark:text-white">
                  No appointments match
                </p>
                <Link
                  href="/doctors"
                  className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#1256D8] px-4 text-[13px] font-medium text-white hover:bg-[#0D46B8]"
                >
                  Find doctors
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </Link>
              </div>
            ) : (
              <div className="overflow-hidden rounded-xl border border-black/[0.08] bg-white dark:border-white/[0.08] dark:bg-[#141923]">
                <div className="divide-y divide-black/[0.06] dark:divide-white/[0.06]">
                  {filteredAppointments.map((apt) => {
                    const doc =
                      typeof apt.doctorId === "object" ? apt.doctorId : null;
                    return (
                      <div
                        key={apt._id}
                        className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center sm:px-5"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="truncate text-[14px] font-medium text-[#0D0D0D] dark:text-white">
                              {doc?.name || "Verified specialist"}
                            </h3>
                            <span className="inline-flex items-center gap-1.5 text-[12px] text-[#52534E] dark:text-slate-400">
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  STATUS_DOT[apt.status] || "bg-zinc-400"
                                }`}
                              />
                              {apt.status}
                            </span>
                          </div>
                          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] tabular-nums text-[#61625E] dark:text-slate-400">
                            <span>{apt.date}</span>
                            <span>
                              {apt.startTime}–{apt.endTime}
                            </span>
                            <span>{apt.mode}</span>
                            <span className="font-mono font-medium text-[#0D0D0D] dark:text-white">
                              ${apt.consultationFee}
                            </span>
                            <span
                              className={
                                apt.paymentStatus === "Paid"
                                  ? "text-emerald-700"
                                  : "text-amber-700"
                              }
                            >
                              {apt.paymentStatus}
                            </span>
                          </p>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-2">
                          {apt.status === "Pending" &&
                            apt.paymentStatus === "Unpaid" && (
                              <button
                                type="button"
                                disabled={payingId === apt._id}
                                onClick={() => handlePayNow(apt._id)}
                                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#1256D8] px-3 text-[12px] font-medium text-white hover:bg-[#0D46B8] disabled:opacity-60"
                              >
                                <CreditCard className="h-3.5 w-3.5" strokeWidth={1.5} />
                                {payingId === apt._id ? "Opening..." : "Pay"}
                              </button>
                            )}
                          {apt.paymentStatus === "Paid" && (
                            <button
                              type="button"
                              onClick={() =>
                                downloadConsultationInvoice(apt, user.name)
                              }
                              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-black/[0.1] bg-white px-3 text-[12px] font-medium text-[#0D0D0D] hover:bg-[#F7F7F5] dark:border-white/[0.12] dark:bg-slate-900 dark:text-white"
                            >
                              <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
                              Invoice
                            </button>
                          )}
                          {apt.status === "Completed" && (
                            <button
                              type="button"
                              onClick={() => openFeedback(apt)}
                              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-black/[0.1] bg-white px-3 text-[12px] font-medium text-[#0D0D0D] hover:bg-[#F7F7F5] dark:border-white/[0.12] dark:bg-slate-900 dark:text-white"
                            >
                              <MessageSquareHeart className="h-3.5 w-3.5" strokeWidth={1.5} />
                              {apt.patientFeedback ? "Edit review" : "Review"}
                            </button>
                          )}
                          {(apt.status === "Pending" ||
                            apt.status === "Confirmed") &&
                            (confirmCancelId === apt._id ? (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleCancel(apt._id)}
                                  className="h-8 rounded-lg bg-rose-600 px-3 text-[12px] font-medium text-white hover:bg-rose-700"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmCancelId(null)}
                                  className="h-8 rounded-lg border border-black/[0.1] bg-white px-3 text-[12px] text-[#52534E]"
                                >
                                  Keep
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmCancelId(apt._id)}
                                className="inline-flex h-8 items-center gap-1 rounded-lg border border-black/[0.08] px-3 text-[12px] font-medium text-rose-600 hover:bg-rose-50"
                              >
                                <XCircle className="h-3.5 w-3.5" strokeWidth={1.5} />
                                Cancel
                              </button>
                            ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ) : tab === "payments" ? (
          <div className="space-y-4">
            <div className="flex items-baseline justify-between">
              <p className="text-[13px] text-[#61625E] dark:text-slate-400">
                Stripe consultation receipts
              </p>
              <span className="font-mono text-[13px] font-medium tabular-nums text-[#0D0D0D] dark:text-white">
                Paid ${stats.totalSpent}
              </span>
            </div>

            {filteredPayments.length === 0 ? (
              <div className="rounded-xl border border-black/[0.08] bg-white p-12 text-center text-[13px] text-[#7A7B75] dark:border-white/[0.08] dark:bg-[#141923]">
                No payments found
              </div>
            ) : (
              <div className="overflow-hidden rounded-xl border border-black/[0.08] bg-white dark:border-white/[0.08] dark:bg-[#141923]">
                <div className="divide-y divide-black/[0.06] md:hidden dark:divide-white/[0.06]">
                  {filteredPayments.map((apt) => (
                    <div key={apt._id} className="flex items-center justify-between gap-3 p-4">
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-medium text-[#0D0D0D] dark:text-white">
                          {apt.doctorId && typeof apt.doctorId === "object"
                            ? apt.doctorId.name
                            : "Specialist"}
                        </p>
                        <p className="mt-0.5 text-[12px] tabular-nums text-[#61625E]">
                          {apt.date} · {apt.paymentStatus}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="font-mono text-[13px] font-medium tabular-nums text-[#0D0D0D] dark:text-white">
                          ${apt.consultationFee}
                        </span>
                        {apt.paymentStatus === "Paid" && (
                          <button
                            type="button"
                            onClick={() =>
                              downloadConsultationInvoice(apt, user.name)
                            }
                            aria-label="Download PDF invoice"
                            className="grid h-8 w-8 place-items-center rounded-lg border border-black/[0.1] text-[#0D0D0D] dark:border-white/[0.12] dark:text-white"
                          >
                            <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <table className="hidden w-full text-left text-[13px] md:table">
                  <thead className="border-b border-black/[0.07] text-[12px] font-normal text-[#61625E] dark:border-white/[0.08]">
                    <tr>
                      <th className="px-5 py-3 font-normal">Specialist</th>
                      <th className="px-5 py-3 font-normal">Date</th>
                      <th className="px-5 py-3 font-normal">Amount</th>
                      <th className="px-5 py-3 font-normal">Status</th>
                      <th className="px-5 py-3 text-right font-normal">Receipt</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/[0.06] dark:divide-white/[0.06]">
                    {filteredPayments.map((apt) => (
                      <tr key={apt._id}>
                        <td className="px-5 py-3.5 font-medium text-[#0D0D0D] dark:text-white">
                          {apt.doctorId && typeof apt.doctorId === "object"
                            ? apt.doctorId.name
                            : "Specialist"}
                        </td>
                        <td className="px-5 py-3.5 tabular-nums text-[#61625E]">
                          {apt.date}
                        </td>
                        <td className="px-5 py-3.5 font-mono font-medium tabular-nums text-[#0D0D0D] dark:text-white">
                          ${apt.consultationFee}
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={
                              apt.paymentStatus === "Paid"
                                ? "text-emerald-700"
                                : "text-amber-700"
                            }
                          >
                            {apt.paymentStatus}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          {apt.paymentStatus === "Paid" ? (
                            <button
                              type="button"
                              onClick={() =>
                                downloadConsultationInvoice(apt, user.name)
                              }
                              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-black/[0.1] bg-white px-3 text-[12px] font-medium text-[#0D0D0D] hover:bg-[#F7F7F5] dark:border-white/[0.12] dark:bg-slate-900 dark:text-white"
                            >
                              <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
                              PDF
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handlePayNow(apt._id)}
                              className="inline-flex h-8 items-center rounded-lg bg-[#1256D8] px-3 text-[12px] font-medium text-white hover:bg-[#0D46B8]"
                            >
                              Pay
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : tab === "saved" ? (
          savedDoctors.length === 0 ? (
            <div className="rounded-xl border border-black/[0.08] bg-white p-12 text-center dark:border-white/[0.08] dark:bg-[#141923]">
              <Bookmark className="mx-auto h-5 w-5 text-[#7A7B75]" strokeWidth={1.5} />
              <p className="mt-3 text-[14px] font-medium text-[#0D0D0D] dark:text-white">
                No saved doctors yet
              </p>
              <Link
                href="/doctors"
                className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#1256D8] px-4 text-[13px] font-medium text-white hover:bg-[#0D46B8]"
              >
                Browse doctors
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {savedDoctors.map((doc) => (
                <DoctorCard key={doc._id} doctor={doc} />
              ))}
            </div>
          )
        ) : tab === "recent" ? (
          recentDoctors.length === 0 ? (
            <div className="rounded-xl border border-black/[0.08] bg-white p-12 text-center dark:border-white/[0.08] dark:bg-[#141923]">
              <History className="mx-auto h-5 w-5 text-[#7A7B75]" strokeWidth={1.5} />
              <p className="mt-3 text-[14px] font-medium text-[#0D0D0D] dark:text-white">
                No recently viewed doctors
              </p>
              <Link
                href="/doctors"
                className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#1256D8] px-4 text-[13px] font-medium text-white hover:bg-[#0D46B8]"
              >
                Explore doctors
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {recentDoctors.map((doc) => (
                <DoctorCard key={doc._id} doctor={doc} />
              ))}
            </div>
          )
        ) : (
          <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 rounded-xl border border-black/[0.08] bg-white p-6 sm:flex-row sm:items-center dark:border-white/[0.08] dark:bg-[#141923]">
              <div>
                <h2 className="text-[16px] font-medium text-[#0D0D0D] dark:text-white">
                  MediConnect AI health chat
                </h2>
                <p className="mt-1 max-w-md text-[13px] text-[#61625E] dark:text-slate-400">
                  Describe symptoms in Bengali, Banglish, or English to find the right department and upcoming slots
                </p>
              </div>
              <Link
                href="/ai-assistant"
                className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#1256D8] px-4 text-[13px] font-medium text-white hover:bg-[#0D46B8]"
              >
                Open chat
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </Link>
            </div>

            <div className="flex flex-wrap gap-2">
              {QUICK_AI_PROMPTS.map((q) => (
                <Link
                  key={q}
                  href="/ai-assistant"
                  className="rounded-lg border border-black/[0.08] bg-white px-3.5 py-2 text-[13px] text-[#52534E] transition-colors hover:border-[#1256D8] hover:text-[#1256D8] dark:border-white/[0.08] dark:bg-[#141923] dark:text-slate-300"
                >
                  {q}
                </Link>
              ))}
            </div>

            {suggestedDoctors.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-[14px] font-medium text-[#0D0D0D] dark:text-white">
                  Top rated specialists
                </h3>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {suggestedDoctors.map((doc) => (
                    <DoctorCard key={doc._id} doctor={doc} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </DashboardShell>

      {/* Review Modal */}
      <AnimatePresence>
        {feedbackTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-xs"
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 4 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              onSubmit={handleSubmitFeedback}
              className="w-full max-w-md rounded-2xl border border-black/[0.08] bg-white p-6 shadow-xl dark:border-white/[0.1] dark:bg-[#141923]"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-[15px] font-medium text-[#0D0D0D] dark:text-white">
                  Rate consultation
                </h3>
                <button
                  type="button"
                  onClick={() => setFeedbackTarget(null)}
                  className="grid h-8 w-8 place-items-center rounded-lg text-[#61625E] hover:bg-[#F7F7F5]"
                >
                  <X className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>

              <div className="mt-4 flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRatingValue(star)}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      className={`h-7 w-7 ${
                        star <= ratingValue
                          ? "fill-amber-400 text-amber-400"
                          : "text-[#D4D4CF]"
                      }`}
                    />
                  </button>
                ))}
              </div>

              <textarea
                rows={3}
                value={commentValue}
                onChange={(e) => setCommentValue(e.target.value)}
                placeholder="Share your feedback"
                className="mt-4 w-full rounded-lg border border-black/[0.1] bg-[#F7F7F5] px-3 py-2 text-[13px] outline-none focus:border-[#1256D8] focus:bg-white dark:border-white/[0.1] dark:bg-slate-900"
              />

              <button
                type="submit"
                disabled={submittingFeedback}
                className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#1256D8] text-[13px] font-medium text-white hover:bg-[#0D46B8] disabled:opacity-60"
              >
                <CheckCircle2 className="h-4 w-4" strokeWidth={1.5} />
                {submittingFeedback ? "Submitting..." : "Submit review"}
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
