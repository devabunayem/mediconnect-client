"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarPlus,
  CheckCircle2,
  ClipboardList,
  LayoutDashboard,
  Pencil,
  Star,
  Trash2,
  X,
} from "lucide-react";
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
import { CustomSelect } from "@/components/ui/custom-select";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";
import type { Appointment, Slot } from "@/types/auth";

type OperatorTab = "overview" | "schedule" | "queue" | "reviews";

interface OperatorSummary {
  totalAppointments: number;
  completedAppointments: number;
  totalRevenue: number;
  averageRating: number;
  totalReviews: number;
}

interface MonthlyVolume {
  month: string;
  appointments: number;
  revenue: number;
}

const STATUS_DOT: Record<string, string> = {
  Confirmed: "bg-[#1256D8]",
  Pending: "bg-amber-500",
  "In-Progress": "bg-indigo-500",
  Completed: "bg-emerald-600",
  Cancelled: "bg-zinc-400",
};

export default function OperatorDashboardPage() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<OperatorTab>("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [summary, setSummary] = useState<OperatorSummary | null>(null);
  const [monthly, setMonthly] = useState<MonthlyVolume[]>([]);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [fetching, setFetching] = useState(true);

  // Create Slot Form
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("10:30");
  const [fee, setFee] = useState("80");
  const [mode, setMode] = useState<"In-Person" | "Online">("Online");
  const [creating, setCreating] = useState(false);

  // Edit Slot Modal
  const [editingSlot, setEditingSlot] = useState<Slot | null>(null);
  const [editDate, setEditDate] = useState("");
  const [editStart, setEditStart] = useState("");
  const [editEnd, setEditEnd] = useState("");
  const [editFee, setEditFee] = useState("");
  const [editMode, setEditMode] = useState<"In-Person" | "Online">("Online");
  const [savingEdit, setSavingEdit] = useState(false);

  // Prescription & consultation notes URL drafts
  const [prescriptionDrafts, setPrescriptionDrafts] = useState<
    Record<string, string>
  >({});
  const [notesUrlDrafts, setNotesUrlDrafts] = useState<Record<string, string>>(
    {}
  );

  const loadOperatorData = useCallback(async (doctorId: string) => {
    try {
      const [analyticsRes, slotsRes, aptRes] = await Promise.all([
        apiFetch<{
          success: boolean;
          summary: OperatorSummary;
          monthlyVolume: MonthlyVolume[];
        }>("/analytics/operator"),
        apiFetch<{ success: boolean; slots: Slot[] }>(
          `/slots?doctorId=${doctorId}`
        ),
        apiFetch<{ success: boolean; appointments: Appointment[] }>(
          "/appointments"
        ),
      ]);
      setSummary(analyticsRes.summary);
      setMonthly(analyticsRes.monthlyVolume || []);
      setSlots(slotsRes.slots || []);
      setAppointments(aptRes.appointments || []);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to load workspace"
      );
    } finally {
      setFetching(false);
    }
  }, []);

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push("/login");
      } else if (user.role !== "operator" && user.role !== "admin") {
        router.push(`/dashboard/${user.role}`);
      } else {
        loadOperatorData(user._id);
        const interval = window.setInterval(() => {
          if (document.visibilityState === "visible") {
            loadOperatorData(user._id);
          }
        }, 15000);
        return () => window.clearInterval(interval);
      }
    }
  }, [user, loading, router, loadOperatorData]);

  const query = searchQuery.trim().toLowerCase();

  const filteredSlots = useMemo(
    () =>
      slots.filter(
        (s) =>
          !query ||
          s.date.includes(query) ||
          s.startTime.includes(query) ||
          s.mode.toLowerCase().includes(query)
      ),
    [slots, query]
  );

  const filteredQueue = useMemo(
    () =>
      appointments.filter((apt) => {
        const patientName =
          typeof apt.patientId === "object" ? apt.patientId?.name || "" : "";
        return (
          !query ||
          patientName.toLowerCase().includes(query) ||
          (apt.patientName || "").toLowerCase().includes(query) ||
          apt.date.includes(query) ||
          apt.status.toLowerCase().includes(query)
        );
      }),
    [appointments, query]
  );

  const reviews = useMemo(
    () => appointments.filter((apt) => Boolean(apt.patientFeedback?.rating)),
    [appointments]
  );

  const openSlotsCount = useMemo(
    () => slots.filter((s) => !s.isBooked).length,
    [slots]
  );
  const bookedSlotsCount = slots.length - openSlotsCount;

  const handleCreateSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date) {
      toast.error("Select a slot date");
      return;
    }
    setCreating(true);
    try {
      await apiFetch("/slots", {
        method: "POST",
        body: JSON.stringify({
          date,
          startTime,
          endTime,
          consultationFee: Number(fee),
          mode,
        }),
      });
      toast.success("Slot published");
      setDate("");
      if (user) loadOperatorData(user._id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Slot creation failed");
    } finally {
      setCreating(false);
    }
  };

  const openEditSlot = (slot: Slot) => {
    setEditingSlot(slot);
    setEditDate(slot.date);
    setEditStart(slot.startTime);
    setEditEnd(slot.endTime);
    setEditFee(String(slot.consultationFee));
    setEditMode(slot.mode);
  };

  const handleSaveSlotEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSlot) return;
    setSavingEdit(true);
    try {
      await apiFetch(`/slots/${editingSlot._id}`, {
        method: "PATCH",
        body: JSON.stringify({
          date: editDate,
          startTime: editStart,
          endTime: editEnd,
          consultationFee: Number(editFee),
          mode: editMode,
        }),
      });
      toast.success("Slot updated");
      setEditingSlot(null);
      if (user) loadOperatorData(user._id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteSlot = async (slotId: string) => {
    try {
      await apiFetch(`/slots/${slotId}`, { method: "DELETE" });
      toast.success("Slot removed");
      if (user) loadOperatorData(user._id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    }
  };

  const handleUpdateStatus = async (
    aptId: string,
    status: "In-Progress" | "Completed",
    attendanceMarked?: boolean
  ) => {
    try {
      const prescription = prescriptionDrafts[aptId];
      const consultationNotesUrl = notesUrlDrafts[aptId];
      await apiFetch(`/appointments/${aptId}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          status,
          ...(attendanceMarked !== undefined ? { attendanceMarked } : {}),
          ...(prescription ? { prescription } : {}),
          ...(consultationNotesUrl !== undefined
            ? { consultationNotesUrl: consultationNotesUrl.trim() }
            : {}),
        }),
      });
      toast.success(`Status updated to ${status}`);
      if (user) loadOperatorData(user._id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    }
  };

  const navItems: DashboardNavItem[] = [
    { id: "overview", label: "Overview", icon: <LayoutDashboard /> },
    {
      id: "schedule",
      label: "Schedule",
      icon: <CalendarPlus />,
      badge: slots.length || undefined,
    },
    {
      id: "queue",
      label: "Patient queue",
      icon: <ClipboardList />,
      badge: appointments.length || undefined,
    },
    {
      id: "reviews",
      label: "Reviews",
      icon: <Star />,
      badge: reviews.length || undefined,
    },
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
        roleLabel={user.operatorType === "clinic" ? "Clinic" : "Doctor"}
        title={user.name}
        user={user}
        navItems={navItems}
        activeTab={tab}
        onTabChange={(id) => setTab(id as OperatorTab)}
        onLogout={() => {
          logout();
          router.push("/");
        }}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search"
        headerActions={
          <button
            type="button"
            onClick={() => setTab("schedule")}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#1256D8] px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-[#0D46B8]"
          >
            New slot
          </button>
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
            {/* Clean Stat Row */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {[
                {
                  label: "Total visits",
                  value: summary?.totalAppointments ?? appointments.length,
                },
                {
                  label: "Completed",
                  value: summary?.completedAppointments ?? 0,
                },
                {
                  label: "Revenue",
                  value: `$${summary?.totalRevenue ?? 0}`,
                },
                {
                  label: "Rating",
                  value: (summary?.averageRating ?? 0).toFixed(1),
                },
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

            {/* Wide Revenue Chart + Narrow Slot Utilization */}
            <div className="grid gap-4 lg:grid-cols-12">
              <div className="rounded-xl border border-black/[0.08] bg-white p-5 sm:p-6 lg:col-span-8 dark:border-white/[0.08] dark:bg-[#141923]">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="text-[14px] font-medium text-[#0D0D0D] dark:text-white">
                    Monthly revenue
                  </h2>
                  <span className="font-mono text-[12px] tabular-nums text-[#7A7B75]">
                    USD
                  </span>
                </div>
                {monthly.length === 0 ? (
                  <p className="py-16 text-center text-[13px] text-[#7A7B75]">
                    No revenue recorded yet
                  </p>
                ) : (
                  <div className="mt-4 h-[240px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={monthly}>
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
                          dataKey="revenue"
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
                  Schedule capacity
                </h2>
                <div className="mt-5 space-y-4">
                  {[
                    {
                      label: "Open slots",
                      count: openSlotsCount,
                      color: "bg-[#1256D8]",
                    },
                    {
                      label: "Booked slots",
                      count: bookedSlotsCount,
                      color: "bg-emerald-600",
                    },
                  ].map((row) => {
                    const pct = slots.length
                      ? Math.round((row.count / slots.length) * 100)
                      : 0;
                    return (
                      <div key={row.label} className="space-y-1.5">
                        <div className="flex items-center justify-between text-[13px]">
                          <span className="flex items-center gap-2 text-[#52534E] dark:text-slate-300">
                            <span
                              className={`h-2 w-2 rounded-full ${row.color}`}
                            />
                            {row.label}
                          </span>
                          <span className="font-mono text-[12px] tabular-nums text-[#0D0D0D] dark:text-white">
                            {row.count}
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F2F2EE] dark:bg-slate-800">
                          <div
                            className={`h-full rounded-full ${row.color}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <p className="mt-6 border-t border-black/[0.06] pt-4 text-[12px] text-[#61625E] dark:border-white/[0.06] dark:text-slate-400">
                  Verification:{" "}
                  <span className="font-medium capitalize text-[#0D0D0D] dark:text-white">
                    {user.verificationStatus}
                  </span>
                </p>
              </div>
            </div>
          </div>
        ) : tab === "schedule" ? (
          <div className="space-y-6">
            {/* Compact 2-col Slot Publisher */}
            <form
              onSubmit={handleCreateSlot}
              className="rounded-xl border border-black/[0.08] bg-white p-5 dark:border-white/[0.08] dark:bg-[#141923]"
            >
              <h2 className="text-[14px] font-medium text-[#0D0D0D] dark:text-white">
                Publish consultation slot
              </h2>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  className="col-span-2 rounded-lg border border-black/[0.1] bg-[#F7F7F5] px-3 py-2 text-[13px] outline-none focus:border-[#1256D8] focus:bg-white sm:col-span-1 dark:border-white/[0.1] dark:bg-slate-900"
                />
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  required
                  className="rounded-lg border border-black/[0.1] bg-[#F7F7F5] px-3 py-2 text-[13px] outline-none focus:border-[#1256D8] focus:bg-white dark:border-white/[0.1] dark:bg-slate-900"
                />
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  required
                  className="rounded-lg border border-black/[0.1] bg-[#F7F7F5] px-3 py-2 text-[13px] outline-none focus:border-[#1256D8] focus:bg-white dark:border-white/[0.1] dark:bg-slate-900"
                />
                <input
                  type="number"
                  min="0"
                  value={fee}
                  onChange={(e) => setFee(e.target.value)}
                  placeholder="Fee $"
                  required
                  className="rounded-lg border border-black/[0.1] bg-[#F7F7F5] px-3 py-2 text-[13px] outline-none focus:border-[#1256D8] focus:bg-white dark:border-white/[0.1] dark:bg-slate-900"
                />
                <CustomSelect
                  value={mode}
                  onChange={(v) => setMode(v as "In-Person" | "Online")}
                  ariaLabel="Consultation mode"
                  size="sm"
                  options={[
                    { value: "Online", label: "Online" },
                    { value: "In-Person", label: "In-Person" },
                  ]}
                  triggerClassName="h-full rounded-lg bg-[#F7F7F5] py-2"
                />
                <button
                  type="submit"
                  disabled={creating}
                  className="col-span-2 rounded-lg bg-[#1256D8] px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#0D46B8] disabled:opacity-60 sm:col-span-1"
                >
                  {creating ? "Adding..." : "Add slot"}
                </button>
              </div>
            </form>

            {/* Slot Grid */}
            {filteredSlots.length === 0 ? (
              <div className="rounded-xl border border-black/[0.08] bg-white p-12 text-center text-[13px] text-[#7A7B75] dark:border-white/[0.08] dark:bg-[#141923]">
                No slots published yet
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {filteredSlots.map((slot) => (
                  <div
                    key={slot._id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-black/[0.08] bg-white p-4 dark:border-white/[0.08] dark:bg-[#141923]"
                  >
                    <div className="min-w-0">
                      <p className="text-[13.5px] font-medium tabular-nums text-[#0D0D0D] dark:text-white">
                        {slot.date}
                      </p>
                      <p className="mt-0.5 text-[12px] tabular-nums text-[#61625E] dark:text-slate-400">
                        {slot.startTime}–{slot.endTime} · {slot.mode} · $
                        {slot.consultationFee}
                      </p>
                    </div>
                    {slot.isBooked ? (
                      <span className="shrink-0 text-[11.5px] font-medium text-emerald-700">
                        Booked
                      </span>
                    ) : (
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditSlot(slot)}
                          aria-label="Edit slot"
                          className="grid h-8 w-8 place-items-center rounded-lg border border-black/[0.08] text-[#52534E] hover:border-[#1256D8] hover:text-[#1256D8]"
                        >
                          <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSlot(slot._id)}
                          aria-label="Delete slot"
                          className="grid h-8 w-8 place-items-center rounded-lg border border-black/[0.08] text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : tab === "queue" ? (
          filteredQueue.length === 0 ? (
            <div className="rounded-xl border border-black/[0.08] bg-white p-12 text-center text-[13px] text-[#7A7B75] dark:border-white/[0.08] dark:bg-[#141923]">
              No patients in queue
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-black/[0.08] bg-white dark:border-white/[0.08] dark:bg-[#141923]">
              <div className="divide-y divide-black/[0.06] dark:divide-white/[0.06]">
                {filteredQueue.map((apt) => {
                  const patient =
                    typeof apt.patientId === "object" ? apt.patientId : null;
                  return (
                    <div key={apt._id} className="space-y-3 p-4 sm:p-5">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[14px] font-medium text-[#0D0D0D] dark:text-white">
                            {apt.patientName || patient?.name || "Patient"}
                          </p>
                          <p className="mt-0.5 text-[12.5px] tabular-nums text-[#61625E] dark:text-slate-400">
                            {apt.date} · {apt.startTime}–{apt.endTime} ·{" "}
                            {apt.mode}
                          </p>
                          {apt.symptoms && (
                            <p className="mt-1 text-[12.5px] text-[#52534E] dark:text-slate-300">
                              Concern: {apt.symptoms}
                            </p>
                          )}
                        </div>
                        <span className="inline-flex items-center gap-1.5 text-[12px] text-[#52534E] dark:text-slate-300">
                          <span
                            className={`h-2 w-2 rounded-full ${
                              STATUS_DOT[apt.status] || "bg-zinc-400"
                            }`}
                          />
                          {apt.status}
                        </span>
                      </div>

                      {(apt.status === "Confirmed" ||
                        apt.status === "In-Progress") && (
                        <div className="space-y-2">
                          <div className="grid gap-2 sm:grid-cols-2">
                            <input
                              type="text"
                              value={
                                prescriptionDrafts[apt._id] ??
                                apt.prescription ??
                                ""
                              }
                              onChange={(e) =>
                                setPrescriptionDrafts((prev) => ({
                                  ...prev,
                                  [apt._id]: e.target.value,
                                }))
                              }
                              placeholder="Digital prescription or advice..."
                              className="min-w-0 rounded-lg border border-black/[0.1] bg-[#F7F7F5] px-3 py-2 text-[13px] outline-none focus:border-[#1256D8] focus:bg-white dark:border-white/[0.1] dark:bg-slate-900"
                            />
                            <input
                              type="url"
                              value={
                                notesUrlDrafts[apt._id] ??
                                apt.consultationNotesUrl ??
                                ""
                              }
                              onChange={(e) =>
                                setNotesUrlDrafts((prev) => ({
                                  ...prev,
                                  [apt._id]: e.target.value,
                                }))
                              }
                              placeholder="Consultation notes URL (https://...)"
                              className="min-w-0 rounded-lg border border-black/[0.1] bg-[#F7F7F5] px-3 py-2 text-[13px] outline-none focus:border-[#1256D8] focus:bg-white dark:border-white/[0.1] dark:bg-slate-900"
                            />
                          </div>
                          <div className="flex flex-wrap justify-end gap-2">
                            {apt.status === "Confirmed" && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateStatus(apt._id, "In-Progress", true)
                                }
                                className="h-9 rounded-lg border border-black/[0.1] bg-white px-3.5 text-[12px] font-medium text-[#0D0D0D] hover:bg-[#F7F7F5]"
                              >
                                Start
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateStatus(apt._id, "Completed", true)
                              }
                              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#1256D8] px-3.5 text-[12px] font-medium text-white hover:bg-[#0D46B8]"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                              Complete
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )
        ) : reviews.length === 0 ? (
          <div className="rounded-xl border border-black/[0.08] bg-white p-12 text-center text-[13px] text-[#7A7B75] dark:border-white/[0.08] dark:bg-[#141923]">
            No patient reviews yet
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {reviews.map((apt) => (
              <div
                key={apt._id}
                className="rounded-xl border border-black/[0.08] bg-white p-5 dark:border-white/[0.08] dark:bg-[#141923]"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[13.5px] font-medium text-[#0D0D0D] dark:text-white">
                    {apt.patientName || "Patient"}
                  </p>
                  <span className="inline-flex items-center gap-1 font-mono text-[12px] font-medium tabular-nums text-[#0D0D0D] dark:text-white">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {apt.patientFeedback?.rating}
                  </span>
                </div>
                {apt.patientFeedback?.comment && (
                  <p className="mt-2 text-[13px] leading-relaxed text-[#52534E] dark:text-slate-300">
                    {apt.patientFeedback.comment}
                  </p>
                )}
                <p className="mt-2 text-[11.5px] tabular-nums text-[#7A7B75]">
                  {apt.date}
                </p>
              </div>
            ))}
          </div>
        )}
      </DashboardShell>

      {/* Edit Slot Modal */}
      <AnimatePresence>
        {editingSlot && (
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
              onSubmit={handleSaveSlotEdit}
              className="w-full max-w-md rounded-2xl border border-black/[0.08] bg-white p-6 shadow-xl dark:border-white/[0.1] dark:bg-[#141923]"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-[15px] font-medium text-[#0D0D0D] dark:text-white">
                  Edit slot
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingSlot(null)}
                  className="grid h-8 w-8 place-items-center rounded-lg text-[#61625E] hover:bg-[#F7F7F5]"
                >
                  <X className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <input
                  type="date"
                  value={editDate}
                  onChange={(e) => setEditDate(e.target.value)}
                  required
                  className="col-span-2 rounded-lg border border-black/[0.1] bg-[#F7F7F5] px-3 py-2 text-[13px] outline-none focus:border-[#1256D8]"
                />
                <input
                  type="time"
                  value={editStart}
                  onChange={(e) => setEditStart(e.target.value)}
                  required
                  className="rounded-lg border border-black/[0.1] bg-[#F7F7F5] px-3 py-2 text-[13px] outline-none focus:border-[#1256D8]"
                />
                <input
                  type="time"
                  value={editEnd}
                  onChange={(e) => setEditEnd(e.target.value)}
                  required
                  className="rounded-lg border border-black/[0.1] bg-[#F7F7F5] px-3 py-2 text-[13px] outline-none focus:border-[#1256D8]"
                />
                <input
                  type="number"
                  min="0"
                  value={editFee}
                  onChange={(e) => setEditFee(e.target.value)}
                  required
                  className="rounded-lg border border-black/[0.1] bg-[#F7F7F5] px-3 py-2 text-[13px] outline-none focus:border-[#1256D8]"
                />
                <CustomSelect
                  value={editMode}
                  onChange={(v) => setEditMode(v as "In-Person" | "Online")}
                  ariaLabel="Edit consultation mode"
                  size="sm"
                  options={[
                    { value: "Online", label: "Online" },
                    { value: "In-Person", label: "In-Person" },
                  ]}
                  triggerClassName="h-full rounded-lg bg-[#F7F7F5] py-2"
                />
              </div>

              <button
                type="submit"
                disabled={savingEdit}
                className="mt-5 h-10 w-full rounded-lg bg-[#1256D8] text-[13px] font-medium text-white hover:bg-[#0D46B8] disabled:opacity-60"
              >
                {savingEdit ? "Saving..." : "Save changes"}
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
