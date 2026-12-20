"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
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
  Cell,
  Pie,
  PieChart,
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
import { MediConnectWhiteLogo } from "@/components/SiteHeader";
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

const STATUS_COLORS: Record<string, string> = {
  Pending: "#F59E0B",
  Confirmed: "#1256D8",
  "In-Progress": "#6366F1",
  Completed: "#10B981",
  Cancelled: "#94A3B8",
};

const QUICK_AI_PROMPTS = [
  "Persistent headache for 3 days",
  "Chest discomfort & fatigue",
  "Skin rash or itching",
  "Child fever & sore throat",
];

function DoctorMiniCard({ doctor }: { doctor: AuthUser }) {
  return (
    <Link
      href={`/doctors/${doctor._id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#E6E6E3] bg-white transition hover:-translate-y-0.5 hover:border-[#1256D8] dark:border-slate-700 dark:bg-slate-900"
    >
      <div className="relative aspect-[4/3.6] w-full overflow-hidden bg-[#1256D8]">
        {doctor.profileImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={doctor.profileImage}
            alt={doctor.name}
            loading="lazy"
            className="h-full w-full object-cover object-bottom transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-3xl font-semibold text-white">
            {doctor.name.slice(0, 2).toUpperCase()}
          </div>
        )}
        <div className="absolute left-2.5 right-2.5 top-2.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-[#1256D8] shadow-sm">
            <BadgeCheck className="h-3 w-3" />
            Verified
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-[#0D0D0D] shadow-sm">
            <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
            {(doctor.averageRating ?? 0).toFixed(1)}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-[#0D0D0D] dark:text-white">
              {doctor.name}
            </h3>
            <p className="truncate text-xs font-medium text-[#1256D8]">
              {doctor.department || "Specialist"}
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-[#EDF2FC] px-2.5 py-0.5 text-[11px] font-semibold text-[#1256D8]">
            ${doctor.consultationFee ?? 0}
          </span>
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-[#EFEFEB] pt-2.5 text-xs font-medium text-[#4A4B47] transition group-hover:text-[#1256D8] dark:border-slate-800 dark:text-slate-300">
          <span>Book consultation</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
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

  const suggestedDoctors = useMemo(() => {
    return [...allDoctors]
      .sort((a, b) => (b.averageRating ?? 0) - (a.averageRating ?? 0))
      .slice(0, 3);
  }, [allDoctors]);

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

  const nextAppointment = useMemo(() => {
    return appointments.find(
      (a) => a.status === "Confirmed" || a.status === "Pending"
    );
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
      byMonth[m] =
        (byMonth[m] || 0) +
        (a.paymentStatus === "Paid" ? a.consultationFee : 0);
    }
    return Object.entries(byMonth)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, amount]) => ({ month, amount }));
  }, [appointments]);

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
      toast.error(
        err instanceof Error ? err.message : "Could not submit feedback"
      );
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const navItems: DashboardNavItem[] = [
    {
      id: "overview",
      label: "Overview",
      icon: <LayoutDashboard />,
    },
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
      label: "Saved Doctors",
      icon: <Bookmark />,
      badge: savedDoctors.length || undefined,
    },
    {
      id: "recent",
      label: "Recently Viewed",
      icon: <History />,
      badge: recentDoctors.length || undefined,
    },
    {
      id: "suggestions",
      label: "Care Suggestions",
      icon: <Sparkles />,
    },
  ];

  if (loading || !user) {
    return (
      <main className="flex min-h-screen flex-1 items-center justify-center bg-[#FAF9F7]">
        <div className="mc-skeleton h-12 w-48 rounded-2xl" />
      </main>
    );
  }

  return (
    <>
      <DashboardShell
        roleLabel="Patient Workspace"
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
        searchPlaceholder="Search doctors, dates, payments..."
        headerActions={
          <Link
            href="/doctors"
            className="hidden items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-medium text-[#0D0D0D] transition hover:bg-[#FAF9F7] sm:inline-flex"
          >
            Book Specialist
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      >
        {fetching ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="mc-skeleton h-28 rounded-2xl" />
            ))}
          </div>
        ) : tab === "overview" ? (
          <div className="space-y-6">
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
                  className="rounded-2xl border border-[#E6E6E3] bg-[#FAF9F7] p-4 transition hover:border-[#1256D8]/40 sm:p-5 dark:border-slate-800 dark:bg-slate-900/60"
                >
                  <p className="text-xs font-medium text-[#61625E] dark:text-slate-400">
                    {kpi.label}
                  </p>
                  <p className={`mt-1.5 text-2xl font-semibold tracking-[-0.03em] sm:text-3xl ${kpi.accent}`}>
                    {kpi.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Next Appointment Highlight */}
            {nextAppointment && (
              <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#DCE7FA] bg-[#EDF2FC] p-5 sm:flex-row sm:items-center dark:border-blue-900 dark:bg-blue-950/40">
                <div className="min-w-0">
                  <span className="text-xs font-medium text-[#1256D8]">
                    Next Consultation
                  </span>
                  <h2 className="mt-1 truncate text-base font-semibold text-[#0D0D0D] dark:text-white">
                    {typeof nextAppointment.doctorId === "object"
                      ? nextAppointment.doctorId.name
                      : "Verified Specialist"}
                  </h2>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#4A4B47] dark:text-slate-300">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-[#1256D8]" />
                      {nextAppointment.date}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-[#1256D8]" />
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
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#1256D8] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#0D46B8] disabled:opacity-60"
                    >
                      <CreditCard className="h-3.5 w-3.5" />
                      {payingId === nextAppointment._id ? "Opening..." : `Pay $${nextAppointment.consultationFee}`}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => downloadConsultationInvoice(nextAppointment, user.name)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#0D0D0D] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#1256D8]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      PDF Invoice
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setTab("appointments")}
                    className="rounded-full border border-[#C9D8F5] bg-white px-4 py-2 text-xs font-medium text-[#1256D8] transition hover:bg-[#1256D8] hover:text-white"
                  >
                    Manage
                  </button>
                </div>
              </div>
            )}

            {/* Charts */}
            <div className="grid gap-4 lg:grid-cols-12">
              <div className="rounded-2xl border border-[#E6E6E3] bg-[#FAF9F7] p-5 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900/50">
                <p className="text-xs font-semibold text-[#0D0D0D] dark:text-white">
                  Booking Breakdown
                </p>
                {statusChartData.length === 0 ? (
                  <p className="py-12 text-center text-xs text-[#8D8E88]">
                    No appointments yet
                  </p>
                ) : (
                  <div className="mt-3 h-[210px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={statusChartData}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={52}
                          outerRadius={78}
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
              </div>

              <div className="rounded-2xl border border-[#E6E6E3] bg-[#FAF9F7] p-5 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900/50">
                <p className="text-xs font-semibold text-[#0D0D0D] dark:text-white">
                  Monthly Care Spend (USD)
                </p>
                {spendChartData.length === 0 ? (
                  <p className="py-12 text-center text-xs text-[#8D8E88]">
                    No payments recorded yet
                  </p>
                ) : (
                  <div className="mt-3 h-[210px]">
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
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {["All", "Pending", "Confirmed", "Completed", "Cancelled"].map(
                  (status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setStatusFilter(status)}
                      className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                        statusFilter === status
                          ? "border-[#0D0D0D] bg-[#0D0D0D] text-white"
                          : "border-[#E6E6E3] bg-[#FAF9F7] text-[#5F605B] hover:border-[#1256D8] hover:text-[#1256D8]"
                      }`}
                    >
                      {status}
                    </button>
                  )
                )}
              </div>
              <span className="text-xs text-[#7A7B76]">
                {filteredAppointments.length} booking
                {filteredAppointments.length === 1 ? "" : "s"}
              </span>
            </div>

            {filteredAppointments.length === 0 ? (
              <div className="rounded-2xl border border-[#E6E6E3] bg-[#FAF9F7] p-10 text-center">
                <p className="text-sm font-medium text-[#0D0D0D]">
                  No matching appointments found
                </p>
                <Link
                  href="/doctors"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#1256D8] px-5 py-2 text-xs font-medium text-white hover:bg-[#0D46B8]"
                >
                  Find a Specialist
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredAppointments.map((apt) => {
                  const doc = typeof apt.doctorId === "object" ? apt.doctorId : null;
                  return (
                    <div
                      key={apt._id}
                      className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E6E6E3] bg-[#FAF9F7] p-4 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900/50"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="truncate text-sm font-semibold text-[#0D0D0D] dark:text-white">
                            {doc?.name || "Verified Specialist"}
                          </h3>
                          <span className="rounded-full bg-white px-2.5 py-0.5 text-[10.5px] font-semibold text-[#1256D8] border border-[#E6E6E3]">
                            {apt.status}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
                              apt.paymentStatus === "Paid"
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {apt.paymentStatus}
                          </span>
                        </div>
                        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#61625E]">
                          <span>{apt.date}</span>
                          <span>{apt.startTime}–{apt.endTime}</span>
                          <span>{apt.mode}</span>
                          <span className="font-semibold text-[#0D0D0D] dark:text-white">
                            ${apt.consultationFee}
                          </span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {apt.status === "Pending" && apt.paymentStatus === "Unpaid" && (
                          <button
                            type="button"
                            disabled={payingId === apt._id}
                            onClick={() => handlePayNow(apt._id)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#1256D8] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#0D46B8] disabled:opacity-60"
                          >
                            <CreditCard className="h-3.5 w-3.5" />
                            {payingId === apt._id ? "Opening..." : "Pay Now"}
                          </button>
                        )}
                        {apt.paymentStatus === "Paid" && (
                          <button
                            type="button"
                            onClick={() => downloadConsultationInvoice(apt, user.name)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#E6E6E3] bg-white px-3.5 py-1.5 text-xs font-medium text-[#0D0D0D] hover:border-[#1256D8] hover:text-[#1256D8]"
                          >
                            <Download className="h-3.5 w-3.5" />
                            Invoice
                          </button>
                        )}
                        {apt.status === "Completed" && (
                          <button
                            type="button"
                            onClick={() => openFeedback(apt)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#E6E6E3] bg-white px-3.5 py-1.5 text-xs font-medium text-[#0D0D0D] hover:border-[#1256D8] hover:text-[#1256D8]"
                          >
                            <MessageSquareHeart className="h-3.5 w-3.5" />
                            {apt.patientFeedback ? "Edit Review" : "Review"}
                          </button>
                        )}
                        {(apt.status === "Pending" || apt.status === "Confirmed") &&
                          (confirmCancelId === apt._id ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleCancel(apt._id)}
                                className="rounded-full bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-700"
                              >
                                Confirm Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmCancelId(null)}
                                className="rounded-full border border-[#E6E6E3] bg-white px-3 py-1.5 text-xs text-[#61625E]"
                              >
                                Keep
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmCancelId(apt._id)}
                              className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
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
        ) : tab === "payments" ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#0D0D0D] dark:text-white">
                Payments &amp; PDF Invoices
              </h2>
              <span className="text-xs font-medium text-[#1256D8]">
                Total Paid: ${stats.totalSpent}
              </span>
            </div>

            {filteredPayments.length === 0 ? (
              <p className="rounded-2xl border border-[#E6E6E3] bg-[#FAF9F7] p-10 text-center text-xs text-[#8D8E88]">
                No payment records match your search.
              </p>
            ) : (
              <>
                <div className="grid gap-2.5 md:hidden">
                  {filteredPayments.map((apt) => (
                    <div key={apt._id} className="rounded-2xl border border-[#E6E6E3] bg-[#FAF9F7] p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-[#0D0D0D]">
                            {typeof apt.doctorId === "object" ? apt.doctorId.name : "Specialist"}
                          </p>
                          <p className="text-xs text-[#61625E]">{apt.date} · {apt.mode}</p>
                        </div>
                        <span className="text-sm font-semibold text-[#0D0D0D]">
                          ${apt.consultationFee}
                        </span>
                      </div>
                      <div className="mt-3 flex items-center justify-between border-t border-[#EAEAE5] pt-2.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
                            apt.paymentStatus === "Paid"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {apt.paymentStatus}
                        </span>
                        {apt.paymentStatus === "Paid" && (
                          <button
                            type="button"
                            onClick={() => downloadConsultationInvoice(apt, user.name)}
                            className="inline-flex items-center gap-1 rounded-full bg-white border border-[#E6E6E3] px-3 py-1 text-[11px] font-medium text-[#0D0D0D]"
                          >
                            <Download className="h-3 w-3" />
                            PDF
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="hidden overflow-x-auto rounded-2xl border border-[#E6E6E3] md:block">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#FAF9F7] text-[#61625E]">
                      <tr>
                        <th className="px-4 py-3 font-medium">Specialist</th>
                        <th className="px-4 py-3 font-medium">Date</th>
                        <th className="px-4 py-3 font-medium">Amount</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                        <th className="px-4 py-3 text-right font-medium">Receipt</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFEFEB] bg-white">
                      {filteredPayments.map((apt) => (
                        <tr key={apt._id}>
                          <td className="px-4 py-3 font-medium text-[#0D0D0D]">
                            {typeof apt.doctorId === "object" ? apt.doctorId.name : "Specialist"}
                          </td>
                          <td className="px-4 py-3 text-[#61625E]">{apt.date}</td>
                          <td className="px-4 py-3 font-semibold text-[#0D0D0D]">${apt.consultationFee}</td>
                          <td className="px-4 py-3">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
                                apt.paymentStatus === "Paid"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-amber-100 text-amber-800"
                              }`}
                            >
                              {apt.paymentStatus}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            {apt.paymentStatus === "Paid" ? (
                              <button
                                type="button"
                                onClick={() => downloadConsultationInvoice(apt, user.name)}
                                className="inline-flex items-center gap-1 rounded-full border border-[#E6E6E3] bg-[#FAF9F7] px-3 py-1 text-[11px] font-medium text-[#0D0D0D] hover:border-[#1256D8] hover:text-[#1256D8]"
                              >
                                <Download className="h-3 w-3" />
                                PDF Invoice
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handlePayNow(apt._id)}
                                className="inline-flex items-center gap-1 rounded-full bg-[#1256D8] px-3 py-1 text-[11px] font-medium text-white hover:bg-[#0D46B8]"
                              >
                                Pay Now
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        ) : tab === "saved" ? (
          <div className="space-y-4">
            <h2 className="text-sm font-semibold text-[#0D0D0D] dark:text-white">
              Saved Doctors ({savedDoctors.length})
            </h2>
            {savedDoctors.length === 0 ? (
              <div className="rounded-2xl border border-[#E6E6E3] bg-[#FAF9F7] p-10 text-center">
                <Bookmark className="mx-auto h-6 w-6 text-[#1256D8]" />
                <p className="mt-2 text-sm font-medium text-[#0D0D0D]">
                  No saved specialists yet
                </p>
                <p className="mt-1 text-xs text-[#61625E]">
                  Save any verified doctor profile to book faster next time.
                </p>
                <Link
                  href="/doctors"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#0D0D0D] px-5 py-2 text-xs font-medium text-white hover:bg-[#1256D8]"
                >
                  Browse Specialists
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {savedDoctors.map((doc) => (
                  <DoctorMiniCard key={doc._id} doctor={doc} />
                ))}
              </div>
            )}
          </div>
        ) : tab === "recent" ? (
          <div className="space-y-4">
            <h2 className="text-sm font-semibold text-[#0D0D0D] dark:text-white">
              Recently Viewed Doctors ({recentDoctors.length})
            </h2>
            {recentDoctors.length === 0 ? (
              <div className="rounded-2xl border border-[#E6E6E3] bg-[#FAF9F7] p-10 text-center">
                <History className="mx-auto h-6 w-6 text-[#1256D8]" />
                <p className="mt-2 text-sm font-medium text-[#0D0D0D]">
                  No recently viewed profiles yet
                </p>
                <p className="mt-1 text-xs text-[#61625E]">
                  Doctors you inspect will show up here automatically.
                </p>
                <Link
                  href="/doctors"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#0D0D0D] px-5 py-2 text-xs font-medium text-white hover:bg-[#1256D8]"
                >
                  Explore Doctors
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {recentDoctors.map((doc) => (
                  <DoctorMiniCard key={doc._id} doctor={doc} />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 rounded-2xl bg-[#1256D8] p-6 text-white sm:flex-row sm:items-center">
              <div className="space-y-1.5">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 [&>svg]:h-5 [&>svg]:w-5">
                  <MediConnectWhiteLogo />
                </span>
                <h2 className="pt-1 text-lg font-semibold tracking-[-0.02em]">
                  Ask MediConnect AI
                </h2>
                <p className="max-w-md text-xs leading-relaxed text-white/80">
                  Describe symptoms in Bengali, Banglish, or English to get matched with the right verified department.
                </p>
              </div>
              <Link
                href="/ai-assistant"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#0D0D0D] transition hover:bg-[#FAF9F7]"
              >
                Open AI Chat
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="flex flex-wrap gap-2">
              {QUICK_AI_PROMPTS.map((q) => (
                <Link
                  key={q}
                  href="/ai-assistant"
                  className="mc-mini-pill bg-[#FAF9F7] px-3.5 py-2 text-xs text-[#2B2C28] transition hover:border-[#1256D8] hover:text-[#1256D8]"
                >
                  {q}
                </Link>
              ))}
            </div>

            {suggestedDoctors.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-[#0D0D0D] dark:text-white">
                  Top Rated Specialists
                </h3>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {suggestedDoctors.map((doc) => (
                    <DoctorMiniCard key={doc._id} doctor={doc} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </DashboardShell>

      {/* Animated Feedback Modal */}
      <AnimatePresence>
        {feedbackTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#080F20]/45 p-4 backdrop-blur-xs"
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              onSubmit={handleSubmitFeedback}
              className="mc-bento-shell w-full max-w-md"
            >
              <div className="mc-bento-card p-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-[#0D0D0D]">
                    Rate Consultation
                  </h3>
                  <button
                    type="button"
                    onClick={() => setFeedbackTarget(null)}
                    className="grid h-8 w-8 place-items-center rounded-full border border-[#E6E6E3] text-[#61625E] hover:text-[#0D0D0D]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-4 flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRatingValue(star)}
                      className="transition hover:scale-110"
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
                  placeholder="Share how your consultation went..."
                  className="mt-4 w-full rounded-xl border border-[#E6E6E3] bg-[#FAF9F7] px-3.5 py-2.5 text-sm outline-none focus:border-[#1256D8]"
                />

                <button
                  type="submit"
                  disabled={submittingFeedback}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1256D8] py-3 text-xs font-semibold text-white hover:bg-[#0D46B8] disabled:opacity-60"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {submittingFeedback ? "Submitting..." : "Submit Review"}
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
