"use client";

import { Calendar, Clock, FileText, Star, XCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";
import type { Appointment } from "@/types/auth";

export default function PatientDashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [fetching, setFetching] = useState(true);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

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
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12">
        <div className="h-64 animate-pulse rounded-2xl bg-white dark:bg-slate-900" />
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            Patient Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Track your consultations, prescriptions, and payment status.
          </p>
        </div>
        <Link
          href="/doctors"
          className="rounded-xl bg-[#303030] dark:bg-[#FFFFFF] dark:text-[#303030] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#303030]/90 dark:hover:bg-[#EBEBEB]"
        >
          Book New Specialist
        </Link>
      </div>

      <section className="mt-8 space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          My Appointments ({appointments.length})
        </h2>

        {fetching ? (
          <div className="h-40 animate-pulse rounded-2xl bg-white dark:bg-slate-900" />
        ) : appointments.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 dark:border-slate-700">
            You have no appointments yet. Browse specialists to book your first consultation.
          </div>
        ) : (
          <div className="grid gap-4">
            {appointments.map((apt) => {
              const doctor =
                typeof apt.doctorId === "object" ? apt.doctorId : { name: "Specialist" };
              return (
                <div
                  key={apt._id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        {doctor.name}
                      </h3>
                      <span className="rounded-full bg-[#EBEBEB] px-2.5 py-0.5 text-xs font-semibold text-[#303030] dark:bg-[#262626] dark:text-[#9EA8B1]">
                        {apt.status}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          apt.paymentStatus === "Paid"
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                            : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                        }`}
                      >
                        {apt.paymentStatus} (${apt.consultationFee})
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {apt.date}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {apt.startTime} - {apt.endTime} ({apt.mode})
                      </span>
                    </div>

                    {apt.prescription && (
                      <p className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        <FileText className="h-3.5 w-3.5 text-[#303030] dark:text-[#FFFFFF]" />
                        Prescription: {apt.prescription}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {apt.status === "Pending" &&
                      (confirmCancelId === apt._id ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleCancel(apt._id)}
                            className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white"
                          >
                            Confirm Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(null)}
                            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold dark:border-slate-700"
                          >
                            Keep
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmCancelId(apt._id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:hover:bg-rose-950/40"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Cancel
                        </button>
                      ))}

                    {apt.status === "Completed" && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#303030] dark:text-[#FFFFFF]">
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
      </section>
    </main>
  );
}
