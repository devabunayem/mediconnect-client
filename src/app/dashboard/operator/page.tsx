"use client";

import { CalendarPlus, DollarSign, Star, Trash2, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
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
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12">
        <div className="h-64 animate-pulse rounded-2xl bg-white dark:bg-slate-900" />
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            Specialist / Operator Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Status:{" "}
            <span className="font-semibold capitalize text-[#303030] dark:text-[#FFFFFF]">
              {user.verificationStatus}
            </span>
          </p>
        </div>
      </div>

      {/* Aggregation Analytics */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Users className="h-4 w-4 text-[#303030] dark:text-[#FFFFFF]" />
            Total Appointments
          </div>
          <p className="mt-2 text-2xl font-bold">{summary?.totalAppointments ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <CalendarPlus className="h-4 w-4 text-[#303030] dark:text-[#FFFFFF]" />
            Completed
          </div>
          <p className="mt-2 text-2xl font-bold">{summary?.completedAppointments ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <DollarSign className="h-4 w-4 text-[#303030] dark:text-[#FFFFFF]" />
            Total Revenue
          </div>
          <p className="mt-2 text-2xl font-bold">${summary?.totalRevenue ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Star className="h-4 w-4 text-amber-500" />
            Average Rating
          </div>
          <p className="mt-2 text-2xl font-bold">{summary?.averageRating ?? 0}</p>
        </div>
      </div>

      {/* Create Slot */}
      <form
        onSubmit={handleCreateSlot}
        className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="text-lg font-bold">Create Consultation Slot</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-5">
          <input
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
          <input
            type="time"
            required
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
          <input
            type="time"
            required
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
          <input
            type="number"
            min="0"
            required
            value={consultationFee}
            onChange={(e) => setConsultationFee(e.target.value)}
            placeholder="Fee ($)"
            className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value as "Online" | "In-Person")}
            className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="Online">Online</option>
            <option value="In-Person">In-Person</option>
          </select>
        </div>
        <button
          type="submit"
          disabled={creatingSlot}
          className="mt-4 rounded-xl bg-[#303030] dark:bg-[#FFFFFF] dark:text-[#303030] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#303030]/90 dark:hover:bg-[#EBEBEB] disabled:opacity-60"
        >
          {creatingSlot ? "Adding Slot..." : "Add Slot"}
        </button>
      </form>

      {/* Slots List */}
      <section className="mt-8">
        <h2 className="text-lg font-bold">My Schedule Slots ({slots.length})</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {slots.map((slot) => (
            <div
              key={slot._id}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <p className="text-sm font-bold">{slot.date}</p>
                <p className="text-xs text-slate-500">
                  {slot.startTime} - {slot.endTime} • {slot.mode} (${slot.consultationFee})
                </p>
                <span
                  className={`mt-1 inline-block text-[11px] font-semibold ${
                    slot.isBooked ? "text-amber-600" : "text-emerald-600"
                  }`}
                >
                  {slot.isBooked ? "Booked" : "Open"}
                </span>
              </div>
              {!slot.isBooked && (
                <button
                  type="button"
                  onClick={() => handleDeleteSlot(slot._id)}
                  className="rounded-lg p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  aria-label="Delete slot"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Patients Queue */}
      <section className="mt-8">
        <h2 className="text-lg font-bold">My Patients Queue ({appointments.length})</h2>
        <div className="mt-3 space-y-3">
          {appointments.map((apt) => {
            const patient =
              typeof apt.patientId === "object" ? apt.patientId : { name: "Patient" };
            return (
              <div
                key={apt._id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <p className="font-bold">{patient.name}</p>
                  <p className="text-xs text-slate-500">
                    {apt.date} • {apt.startTime}-{apt.endTime} ({apt.mode}) • Status:{" "}
                    <strong>{apt.status}</strong>
                  </p>
                  {apt.symptoms && (
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                      Symptoms: {apt.symptoms}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {apt.status !== "Completed" && apt.status !== "Cancelled" && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleUpdateAppointment(apt._id, "In-Progress")}
                        className="rounded-lg border border-[#303030] dark:border-[#9EA8B1] px-3 py-1.5 text-xs font-semibold text-[#303030] dark:text-[#FFFFFF]"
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
                        className="rounded-lg bg-[#303030] dark:bg-[#FFFFFF] dark:text-[#303030] px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        Complete
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
