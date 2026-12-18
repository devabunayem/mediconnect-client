"use client";

import {
  Bookmark,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Star,
  Video,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";
import type { AuthUser, Slot } from "@/types/auth";

function DoctorDetailContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, refreshUser } = useAuth();
  const [doctor, setDoctor] = useState<AuthUser | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedSlotId, setSelectedSlotId] = useState<string>("");
  const [symptoms, setSymptoms] = useState("");
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadDoctor() {
      try {
        const res = await apiFetch<{
          success: boolean;
          doctor: AuthUser;
          slots: Slot[];
        }>(`/doctors/${params.id}`);
        if (!active) return;
        setDoctor(res.doctor);
        setSlots(res.slots || []);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to load specialist");
      } finally {
        if (active) setLoading(false);
      }
    }
    if (params.id) loadDoctor();
    return () => {
      active = false;
    };
  }, [params.id]);

  const isSaved = Boolean(
    user?.savedSpecialists?.some((id) => String(id) === String(doctor?._id))
  );

  const handleToggleSave = async () => {
    if (!user) {
      toast.error("Please login to save specialists");
      router.push("/login");
      return;
    }
    try {
      const res = await apiFetch<{ success: boolean; saved: boolean }>(
        `/auth/wishlist/${doctor?._id}`,
        { method: "POST" }
      );
      await refreshUser();
      toast.success(res.saved ? "Specialist saved to wishlist" : "Removed from wishlist");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    }
  };

  const handleBookSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please sign in as a patient to book an appointment");
      router.push("/login");
      return;
    }
    if (!selectedSlotId) {
      toast.error("Please select an available time slot");
      return;
    }

    setBooking(true);
    try {
      await apiFetch("/appointments", {
        method: "POST",
        body: JSON.stringify({ slotId: selectedSlotId, symptoms }),
      });
      toast.success("Appointment booked! Manage or pay from your dashboard.");
      router.push("/dashboard/patient");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Booking failed");
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return (
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12">
        <div className="h-64 animate-pulse rounded-2xl bg-white dark:bg-slate-900" />
      </main>
    );
  }

  if (!doctor) {
    return (
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Specialist not found</h1>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
                {doctor.name}
              </h1>
              {doctor.isVerified && <CheckCircle2 className="h-5 w-5 text-[#303030] dark:text-[#FFFFFF]" />}
            </div>
            <p className="mt-1 text-base font-semibold text-[#303030] dark:text-[#FFFFFF] dark:text-[#9EA8B1]">
              {doctor.department || "General Medicine"}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-slate-600 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[#303030] dark:text-[#FFFFFF]" />
                {doctor.clinicAffiliation || "Telehealth Practice"} ({doctor.location || "Online"})
              </span>
              <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
                <Star className="h-4 w-4 fill-current" />
                {doctor.averageRating ? doctor.averageRating.toFixed(1) : "New"} (
                {doctor.totalReviews || 0} reviews)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleToggleSave}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                isSaved
                  ? "border-[#303030] dark:border-[#9EA8B1] bg-[#EBEBEB] text-[#303030] dark:text-[#FFFFFF] dark:bg-[#262626] dark:text-[#9EA8B1]"
                  : "border-slate-300 text-slate-700 dark:border-slate-700 dark:text-slate-300"
              }`}
            >
              <Bookmark className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`} />
              {isSaved ? "Saved" : "Save"}
            </button>
            <div className="rounded-xl bg-[#EBEBEB] px-4 py-2 text-right dark:bg-[#262626]">
              <p className="text-xs text-slate-500 dark:text-slate-400">Consultation Fee</p>
              <p className="text-lg font-bold text-[#303030] dark:text-[#FFFFFF] dark:text-[#9EA8B1]">
                ${doctor.consultationFee ?? 0}
              </p>
            </div>
          </div>
        </div>

        {doctor.qualifications && (
          <p className="mt-5 text-sm text-slate-600 dark:text-slate-300">
            <strong>Qualifications:</strong> {doctor.qualifications}
          </p>
        )}
        {doctor.bio && (
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{doctor.bio}</p>
        )}
      </div>

      {/* Slot Selection & Booking Form */}
      <form
        onSubmit={handleBookSlot}
        className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Available Consultation Slots
        </h2>

        {slots.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-slate-700">
            No open slots available right now. Please check back later.
          </p>
        ) : (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {slots.map((slot) => (
              <button
                key={slot._id}
                type="button"
                onClick={() => setSelectedSlotId(slot._id)}
                className={`flex flex-col items-start rounded-xl border p-4 text-left transition ${
                  selectedSlotId === slot._id
                    ? "border-[#303030] dark:border-[#9EA8B1] bg-[#EBEBEB] ring-2 ring-[#9EA8B1]/30 dark:bg-[#262626]"
                    : "border-slate-200 hover:border-[#9EA8B1] dark:border-slate-700"
                }`}
              >
                <div className="flex w-full items-center justify-between text-xs font-semibold text-[#303030] dark:text-[#FFFFFF] dark:text-[#9EA8B1]">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {slot.date}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Video className="h-3.5 w-3.5" />
                    {slot.mode}
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
                  <Clock className="h-4 w-4 text-slate-400" />
                  {slot.startTime} - {slot.endTime}
                </div>
                <p className="mt-1 text-xs text-slate-500">${slot.consultationFee}</p>
              </button>
            ))}
          </div>
        )}

        <div className="mt-6">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            Symptoms or Reason for Visit (Optional)
          </label>
          <textarea
            rows={3}
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
            placeholder="Briefly describe your symptoms or questions for the specialist..."
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-[#9EA8B1] dark:border-slate-700 dark:bg-slate-950"
          />
        </div>

        <button
          type="submit"
          disabled={booking || slots.length === 0}
          className="mt-6 rounded-xl bg-[#303030] dark:bg-[#FFFFFF] dark:text-[#303030] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#303030]/90 dark:hover:bg-[#EBEBEB] disabled:opacity-50"
        >
          {booking ? "Booking Appointment..." : "Confirm Slot Booking"}
        </button>
      </form>
    </main>
  );
}

export default function DoctorDetailPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 text-sm text-slate-500">
          Loading specialist details...
        </main>
      }
    >
      <DoctorDetailContent />
    </Suspense>
  );
}
