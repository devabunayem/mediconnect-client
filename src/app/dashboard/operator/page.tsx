"use client";

import { CalendarPlus, DollarSign, Star, Trash2, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { PageBanner } from "@/components/PageBanner";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";
import type { Appointment, Slot } from "@/types/auth";

interface OperatorSummary {
  totalAppointments: number;
  completedAppointments: number;
  confirmedAppointments: number;
  totalRevenue: number;
  averageRating: number;
}

export default function OperatorDashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  const [summary, setSummary] = useState<OperatorSummary | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("10:30");
  const [consultationFee, setConsultationFee] = useState("50");
  const [mode, setMode] = useState<"Online" | "In-Person">("Online");
  const [creatingSlot, setCreatingSlot] = useState(false);

  const loadOperatorData = useCallback(async (doctorId: string) => {
    try {
      const [analyticsRes, slotsRes, aptRes] = await Promise.all([
        apiFetch<{ success: boolean; summary: OperatorSummary }>("/analytics/operator"),
        apiFetch<{ success: boolean; slots: Slot[] }>(`/slots?doctorId=${doctorId}`),
        apiFetch<{ success: boolean; appointments: Appointment[] }>("/appointments"),
      ]);
      setSummary(analyticsRes.summary);
      setSlots(slotsRes.slots || []);
      setAppointments(aptRes.appointments || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load operator data");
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
    if (!user) return;
    setCreatingSlot(true);
    try {
      await apiFetch("/slots", {
        method: "POST",
        body: JSON.stringify({
          date,
          startTime,
          endTime,
          consultationFee: Number(consultationFee),
          mode,
        }),
      });
      toast.success("Consultation slot created");
      loadOperatorData(user._id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create slot");
    } finally {
      setCreatingSlot(false);
    }
  };

  const handleDeleteSlot = async (slotId: string) => {
    if (!user) return;
    try {
      await apiFetch(`/slots/${slotId}`, { method: "DELETE" });
      toast.success("Slot removed");
      loadOperatorData(user._id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to remove slot");
    }
  };

  const handleUpdateAppointment = async (
    id: string,
    status: "In-Progress" | "Completed",
    prescription?: string
  ) => {
    if (!user) return;
    try {
      await apiFetch(`/appointments/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status, attendanceMarked: true, prescription }),
      });
      toast.success(`Appointment marked as ${status}`);
      loadOperatorData(user._id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    }
  };

  if (loading || !user) {
    return (
      <main className="flex flex-1 flex-col bg-[#FFFFFF]">
        <PageBanner eyebrow="OPERATOR PORTAL" title="Loading specialist desk..." />
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col bg-[#FFFFFF] dark:bg-[#0B0D12]">
      <PageBanner
        eyebrow={`OPERATOR · ${user.verificationStatus.toUpperCase()}`}
        title={user.name}
        mutedTitle="Schedule, Queue & Analytics"
        subtitle="Manage collision-free consultation slots, patient queues, and real-time MongoDB aggregation metrics."
      >
        <div className="mx-auto grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-white/25 bg-white/15 p-3.5 text-left backdrop-blur-md">
            <div className="flex items-center gap-1.5 text-[11px] text-white/80">
              <Users className="h-3.5 w-3.5" />
              Appointments
            </div>
            <p className="mt-1 text-xl font-semibold text-white">
              {summary?.totalAppointments ?? 0}
            </p>
          </div>
          <div className="rounded-2xl border border-white/25 bg-white/15 p-3.5 text-left backdrop-blur-md">
            <div className="flex items-center gap-1.5 text-[11px] text-white/80">
              <CalendarPlus className="h-3.5 w-3.5" />
              Completed
            </div>
            <p className="mt-1 text-xl font-semibold text-white">
              {summary?.completedAppointments ?? 0}
            </p>
          </div>
          <div className="rounded-2xl border border-white/25 bg-white/15 p-3.5 text-left backdrop-blur-md">
            <div className="flex items-center gap-1.5 text-[11px] text-white/80">
              <DollarSign className="h-3.5 w-3.5" />
              Revenue
            </div>
            <p className="mt-1 text-xl font-semibold text-white">
              ${summary?.totalRevenue ?? 0}
            </p>
          </div>
          <div className="rounded-2xl border border-white/25 bg-white/15 p-3.5 text-left backdrop-blur-md">
            <div className="flex items-center gap-1.5 text-[11px] text-white/80">
              <Star className="h-3.5 w-3.5" />
              Rating
            </div>
            <p className="mt-1 text-xl font-semibold text-white">
              {summary?.averageRating ?? 0}
            </p>
          </div>
        </div>
      </PageBanner>

      <section className="mx-auto w-full max-w-[1160px] flex-1 space-y-8 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mc-bento-shell space-y-2">
          {/* Create Slot Card */}
          <form onSubmit={handleCreateSlot} className="mc-bento-card p-6 sm:p-7">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#939390]">
              CREATE CONSULTATION SLOT
            </span>
            <div className="mt-4 grid gap-3 sm:grid-cols-5">
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="rounded-xl border border-[#E6E6E3] bg-[#F7F7F5] px-3 py-2.5 text-sm outline-none focus:border-[#1256D8] dark:border-slate-700 dark:bg-slate-900"
              />
              <input
                type="time"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="rounded-xl border border-[#E6E6E3] bg-[#F7F7F5] px-3 py-2.5 text-sm outline-none focus:border-[#1256D8] dark:border-slate-700 dark:bg-slate-900"
              />
              <input
                type="time"
                required
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="rounded-xl border border-[#E6E6E3] bg-[#F7F7F5] px-3 py-2.5 text-sm outline-none focus:border-[#1256D8] dark:border-slate-700 dark:bg-slate-900"
              />
              <input
                type="number"
                min="0"
                required
                value={consultationFee}
                onChange={(e) => setConsultationFee(e.target.value)}
                placeholder="Fee ($)"
                className="rounded-xl border border-[#E6E6E3] bg-[#F7F7F5] px-3 py-2.5 text-sm outline-none focus:border-[#1256D8] dark:border-slate-700 dark:bg-slate-900"
              />
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value as "Online" | "In-Person")}
                className="rounded-xl border border-[#E6E6E3] bg-[#F7F7F5] px-3 py-2.5 text-sm outline-none focus:border-[#1256D8] dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="Online">Online</option>
                <option value="In-Person">In-Person</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={creatingSlot}
              className="mt-4 rounded-full bg-[#0D0D0D] px-5 py-2.5 text-xs font-medium text-white transition hover:bg-[#1256D8] disabled:opacity-60"
            >
              {creatingSlot ? "Adding Slot..." : "+ Add Consultation Slot"}
            </button>
          </form>

          {/* Schedule Slots & Patient Queue Grid */}
          <div className="grid gap-2 lg:grid-cols-12">
            <div className="mc-bento-card p-6 lg:col-span-5">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#939390]">
                MY SCHEDULE SLOTS ({slots.length})
              </span>
              <div className="mt-4 space-y-2.5">
                {slots.length === 0 ? (
                  <p className="text-xs text-[#61625E]">No slots created yet.</p>
                ) : (
                  slots.map((slot) => (
                    <div
                      key={slot._id}
                      className="flex items-center justify-between rounded-2xl border border-[#E6E6E3] bg-[#F7F7F5]/60 p-3.5 dark:border-slate-700 dark:bg-slate-800/40"
                    >
                      <div>
                        <p className="text-sm font-medium text-[#0D0D0D] dark:text-white">
                          {slot.date}
                        </p>
                        <p className="text-xs text-[#61625E]">
                          {slot.startTime} - {slot.endTime} · {slot.mode} ($
                          {slot.consultationFee})
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`mc-mini-pill ${
                            slot.isBooked ? "text-amber-600" : "text-emerald-600"
                          }`}
                        >
                          {slot.isBooked ? "Booked" : "Open"}
                        </span>
                        {!slot.isBooked && (
                          <button
                            type="button"
                            onClick={() => handleDeleteSlot(slot._id)}
                            className="rounded-full p-1.5 text-rose-500 hover:bg-rose-50"
                            aria-label="Delete slot"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="mc-bento-card p-6 lg:col-span-7">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#939390]">
                MY PATIENTS QUEUE ({appointments.length})
              </span>
              <div className="mt-4 space-y-2.5">
                {appointments.length === 0 ? (
                  <p className="text-xs text-[#61625E]">No patient bookings yet.</p>
                ) : (
                  appointments.map((apt) => {
                    const patient =
                      typeof apt.patientId === "object"
                        ? apt.patientId
                        : { name: "Patient" };
                    return (
                      <div
                        key={apt._id}
                        className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E6E6E3] bg-[#F7F7F5]/60 p-4 sm:flex-row sm:items-center dark:border-slate-700 dark:bg-slate-800/40"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium text-[#0D0D0D] dark:text-white">
                              {patient.name}
                            </p>
                            <span className="mc-mini-pill">{apt.status}</span>
                          </div>
                          <p className="mt-1 text-xs text-[#61625E]">
                            {apt.date} · {apt.startTime}-{apt.endTime} ({apt.mode})
                          </p>
                          {apt.symptoms && (
                            <p className="mt-1 text-xs text-[#61625E]">
                              Symptoms: {apt.symptoms}
                            </p>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {apt.status !== "Completed" &&
                            apt.status !== "Cancelled" && (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleUpdateAppointment(apt._id, "In-Progress")
                                  }
                                  className="mc-mini-pill hover:border-[#1256D8]"
                                >
                                  In-Progress
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleUpdateAppointment(
                                      apt._id,
                                      "Completed",
                                      "Follow-up consultation completed via MediConnect."
                                    )
                                  }
                                  className="rounded-full bg-[#1256D8] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#0f48b8]"
                                >
                                  Complete
                                </button>
                              </>
                            )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
