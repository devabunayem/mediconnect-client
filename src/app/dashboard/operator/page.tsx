"use client";

import { motion } from "framer-motion";
import {
  CalendarPlus,
  CheckCircle2,
  Pencil,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { PageBanner } from "@/components/PageBanner";
import { CustomSelect } from "@/components/ui/custom-select";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";
import type { Appointment, Slot } from "@/types/auth";

type OperatorTab = "analytics" | "slots" | "queue";

interface OperatorSummary {
  totalAppointments: number;
  completedAppointments: number;
  confirmedAppointments: number;
  totalRevenue: number;
  averageRating: number;
}

interface MonthlyVolume {
  month: string;
  appointments: number;
  revenue: number;
}

export default function OperatorDashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<OperatorTab>("analytics");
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

  // Prescription drafts
  const [prescriptionDrafts, setPrescriptionDrafts] = useState<Record<string, string>>({});

  const loadOperatorData = useCallback(async (doctorId: string) => {
    try {
      const [analyticsRes, slotsRes, aptRes] = await Promise.all([
        apiFetch<{
          success: boolean;
          summary: OperatorSummary;
          monthlyVolume: MonthlyVolume[];
        }>("/analytics/operator"),
        apiFetch<{ success: boolean; slots: Slot[] }>(`/slots?doctorId=${doctorId}`),
        apiFetch<{ success: boolean; appointments: Appointment[] }>("/appointments"),
      ]);
      setSummary(analyticsRes.summary);
      setMonthly(analyticsRes.monthlyVolume || []);
      setSlots(slotsRes.slots || []);
      setAppointments(aptRes.appointments || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load operator data");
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
      }
    }
  }, [user, loading, router, loadOperatorData]);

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
      await apiFetch(`/appointments/${aptId}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          status,
          ...(attendanceMarked !== undefined ? { attendanceMarked } : {}),
          ...(prescription ? { prescription } : {}),
        }),
      });
      toast.success(`Status set to ${status}`);
      if (user) loadOperatorData(user._id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    }
  };

  if (loading || !user) {
    return (
      <main className="flex flex-1 flex-col bg-[#FFFFFF]">
        <PageBanner eyebrow="OPERATOR WORKSPACE" title="Loading workspace..." />
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col bg-[#FFFFFF] dark:bg-[#0B0D12]">
      <PageBanner
        eyebrow={`OPERATOR · ${user.verificationStatus.toUpperCase()}`}
        title={user.name}
        subtitle="Schedule, patient queue, and live revenue analytics."
      >
        <div className="flex max-w-full flex-nowrap items-center justify-center gap-1.5 overflow-x-auto px-1 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {(
            [
              { id: "analytics", label: "Analytics" },
              { id: "slots", label: `Schedule (${slots.length})` },
              { id: "queue", label: `Queue (${appointments.length})` },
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
                    layoutId="operator-tab-pill"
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
        ) : tab === "analytics" ? (
          <div key="analytics" className="mc-dash-panel space-y-6">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[
                { label: "Appointments", value: summary?.totalAppointments ?? 0, accent: "text-[#0D0D0D] dark:text-white" },
                { label: "Completed", value: summary?.completedAppointments ?? 0, accent: "text-emerald-600" },
                { label: "Revenue", value: `$${summary?.totalRevenue ?? 0}`, accent: "text-[#1256D8]" },
                { label: "Avg Rating", value: summary?.averageRating ? `${summary.averageRating}★` : "—", accent: "text-amber-500" },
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

            <div className="grid gap-4 lg:grid-cols-2">
              <div className="mc-bento-card p-6">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#939390]">
                  MONTHLY APPOINTMENTS
                </p>
                {monthly.length === 0 ? (
                  <p className="py-16 text-center text-xs text-[#8D8E88]">
                    No volume data yet
                  </p>
                ) : (
                  <div className="mt-4 h-[240px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={monthly}>
                        <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#7A7B76" }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 11, fill: "#7A7B76" }} axisLine={false} tickLine={false} />
                        <Tooltip />
                        <Area
                          type="monotone"
                          dataKey="appointments"
                          stroke="#1256D8"
                          strokeWidth={2}
                          fill="#1256D8"
                          fillOpacity={0.14}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              <div className="mc-bento-card p-6">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#939390]">
                  MONTHLY REVENUE (USD)
                </p>
                {monthly.length === 0 ? (
                  <p className="py-16 text-center text-xs text-[#8D8E88]">
                    No revenue data yet
                  </p>
                ) : (
                  <div className="mt-4 h-[240px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={monthly}>
                        <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#7A7B76" }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 11, fill: "#7A7B76" }} axisLine={false} tickLine={false} />
                        <Tooltip />
                        <Bar dataKey="revenue" fill="#10B981" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : tab === "slots" ? (
          <div key="slots" className="mc-dash-panel space-y-6">
            {/* Compact Create Slot Form */}
            <form onSubmit={handleCreateSlot} className="mc-bento-card p-6">
              <div className="flex items-center gap-2">
                <CalendarPlus className="h-4 w-4 text-[#1256D8]" />
                <h2 className="text-base font-semibold text-[#0D0D0D] dark:text-white">
                  Publish Consultation Slot
                </h2>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="rounded-xl border border-[#E6E6E3] bg-[#FAF9F7] px-3 py-2 text-xs outline-none focus:border-[#1256D8]"
                  required
                />
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="rounded-xl border border-[#E6E6E3] bg-[#FAF9F7] px-3 py-2 text-xs outline-none focus:border-[#1256D8]"
                  required
                />
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="rounded-xl border border-[#E6E6E3] bg-[#FAF9F7] px-3 py-2 text-xs outline-none focus:border-[#1256D8]"
                  required
                />
                <input
                  type="number"
                  min="0"
                  value={fee}
                  onChange={(e) => setFee(e.target.value)}
                  placeholder="Fee $"
                  className="rounded-xl border border-[#E6E6E3] bg-[#FAF9F7] px-3 py-2 text-xs outline-none focus:border-[#1256D8]"
                  required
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
                  triggerClassName="bg-[#FAF9F7] py-2"
                />
                <button
                  type="submit"
                  disabled={creating}
                  className="rounded-full bg-[#1256D8] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#0D46B8] disabled:opacity-60"
                >
                  {creating ? "Adding..." : "+ Add Slot"}
                </button>
              </div>
            </form>

            {/* Slot List with Edit & Delete */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {slots.length === 0 ? (
                <div className="mc-bento-card col-span-full p-10 text-center text-xs text-[#8D8E88]">
                  No slots published yet.
                </div>
              ) : (
                slots.map((slot) => (
                  <div
                    key={slot._id}
                    className="mc-bento-card flex flex-col justify-between p-4 transition hover:border-[#1256D8]/30"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-[#0D0D0D] dark:text-white">
                          {slot.date}
                        </p>
                        <p className="mt-0.5 text-xs text-[#61625E]">
                          {slot.startTime}–{slot.endTime} · {slot.mode}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
                          slot.isBooked
                            ? "bg-amber-100 text-amber-800"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {slot.isBooked ? "Booked" : "Open"}
                      </span>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[#EFEFEB] pt-3 dark:border-slate-800">
                      <span className="text-sm font-semibold text-[#1256D8]">
                        ${slot.consultationFee}
                      </span>
                      {!slot.isBooked && (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditSlot(slot)}
                            aria-label="Edit slot"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E6E6E3] bg-white text-[#4A4B47] transition hover:border-[#1256D8] hover:text-[#1256D8]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteSlot(slot._id)}
                            aria-label="Delete slot"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-rose-200 bg-white text-rose-500 transition hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          <div key="queue" className="mc-dash-panel space-y-3">
            {appointments.length === 0 ? (
              <div className="mc-bento-card p-10 text-center text-xs text-[#8D8E88]">
                No patient appointments in queue.
              </div>
            ) : (
              appointments.map((apt) => {
                const patientLabel =
                  apt.patientName ||
                  (apt.patientId && typeof apt.patientId === "object"
                    ? apt.patientId.name
                    : "Patient");
                return (
                  <div
                    key={apt._id}
                    className="mc-bento-card flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-semibold text-[#0D0D0D] dark:text-white">
                          {patientLabel}
                        </h3>
                        <span className="mc-mini-pill">{apt.status}</span>
                        <span className="mc-mini-pill">
                          {apt.date} · {apt.startTime} ({apt.mode})
                        </span>
                        {apt.patientFeedback && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
                            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                            {apt.patientFeedback.rating}
                          </span>
                        )}
                      </div>

                      {apt.symptoms && (
                        <p className="mt-2 text-xs text-[#61625E] dark:text-slate-400">
                          {apt.visitType ? `${apt.visitType}: ` : ""}
                          {apt.symptoms}
                        </p>
                      )}

                      {apt.status !== "Completed" && apt.status !== "Cancelled" && (
                        <input
                          type="text"
                          value={prescriptionDrafts[apt._id] ?? apt.prescription ?? ""}
                          onChange={(e) =>
                            setPrescriptionDrafts((prev) => ({
                              ...prev,
                              [apt._id]: e.target.value,
                            }))
                          }
                          placeholder="Add digital prescription / note..."
                          className="mt-3 w-full max-w-md rounded-xl border border-[#E6E6E3] bg-[#FAF9F7] px-3 py-2 text-xs outline-none focus:border-[#1256D8]"
                        />
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {(apt.status === "Pending" || apt.status === "Confirmed") && (
                        <button
                          type="button"
                          onClick={() => handleUpdateStatus(apt._id, "In-Progress", true)}
                          className="mc-mini-pill px-4 py-2 text-xs font-medium hover:border-[#1256D8] hover:text-[#1256D8]"
                        >
                          Start Visit
                        </button>
                      )}
                      {apt.status !== "Completed" && apt.status !== "Cancelled" && (
                        <button
                          type="button"
                          onClick={() => handleUpdateStatus(apt._id, "Completed", true)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#1256D8] px-4 py-2 text-xs font-medium text-white hover:bg-[#0D46B8]"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Complete
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </section>

      {/* Edit Slot Modal */}
      {editingSlot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleSaveSlotEdit}
            className="mc-dash-panel w-full max-w-md rounded-[24px] bg-white p-6 shadow-[0_24px_70px_rgba(0,0,0,0.22)] dark:bg-[#11141B]"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-[#0D0D0D] dark:text-white">
                Edit Consultation Slot
              </h3>
              <button
                type="button"
                onClick={() => setEditingSlot(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F4F4F1] text-[#61625E]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <input
                type="date"
                value={editDate}
                onChange={(e) => setEditDate(e.target.value)}
                required
                className="rounded-xl border border-[#E6E6E3] bg-[#FAF9F7] px-3 py-2.5 text-xs outline-none focus:border-[#1256D8] sm:col-span-2"
              />
              <input
                type="time"
                value={editStart}
                onChange={(e) => setEditStart(e.target.value)}
                required
                className="rounded-xl border border-[#E6E6E3] bg-[#FAF9F7] px-3 py-2.5 text-xs outline-none focus:border-[#1256D8]"
              />
              <input
                type="time"
                value={editEnd}
                onChange={(e) => setEditEnd(e.target.value)}
                required
                className="rounded-xl border border-[#E6E6E3] bg-[#FAF9F7] px-3 py-2.5 text-xs outline-none focus:border-[#1256D8]"
              />
              <input
                type="number"
                min="0"
                value={editFee}
                onChange={(e) => setEditFee(e.target.value)}
                required
                className="rounded-xl border border-[#E6E6E3] bg-[#FAF9F7] px-3 py-2.5 text-xs outline-none focus:border-[#1256D8]"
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
                triggerClassName="bg-[#FAF9F7] py-2.5"
              />
            </div>

            <button
              type="submit"
              disabled={savingEdit}
              className="mt-5 w-full rounded-full bg-[#1256D8] py-3 text-xs font-medium text-white transition hover:bg-[#0D46B8] disabled:opacity-60"
            >
              {savingEdit ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </div>
      )}
    </main>
  );
}
