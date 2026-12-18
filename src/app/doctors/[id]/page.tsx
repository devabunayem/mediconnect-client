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
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { toast } from "sonner";
import { PageBanner } from "@/components/PageBanner";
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
      <main className="flex flex-1 flex-col bg-[#FFFFFF]">
        <PageBanner eyebrow="SPECIALIST PROFILE" title="Loading specialist..." />
      </main>
    );
  }

  if (!doctor) {
    return (
      <main className="flex flex-1 flex-col bg-[#FFFFFF]">
        <PageBanner eyebrow="NOT FOUND" title="Specialist not found" />
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col bg-[#FFFFFF] dark:bg-[#0B0D12]">
      <PageBanner
        eyebrow={doctor.department || "GENERAL MEDICINE"}
        title={doctor.name}
        mutedTitle={doctor.clinicAffiliation || "Verified Telehealth Specialist"}
        subtitle={`${doctor.location || "Online"} · Consultation Fee $${doctor.consultationFee ?? 0}`}
      >
        <div className="flex flex-wrap items-center justify-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-medium text-[#0D0D0D] shadow-[0_4px_14px_rgba(13,13,13,0.1)]">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {doctor.averageRating ? doctor.averageRating.toFixed(1) : "New"} (
            {doctor.totalReviews || 0} reviews)
          </span>
          {doctor.isVerified && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-medium text-[#0D0D0D] shadow-[0_4px_14px_rgba(13,13,13,0.1)]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#1256D8]" />
              Verified License
            </span>
          )}
          <button
            type="button"
            onClick={handleToggleSave}
            className="mc-pill bg-[#0D0D0D] text-white hover:bg-[#1a1a1a] gap-1.5"
          >
            <Bookmark className={`h-3.5 w-3.5 ${isSaved ? "fill-current" : ""}`} />
            {isSaved ? "Saved Specialist" : "Save Specialist"}
          </button>
        </div>
      </PageBanner>

      <section className="mx-auto w-full max-w-[1040px] flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mc-bento-shell space-y-2">
          {/* Bio & Qualifications */}
          {(doctor.qualifications || doctor.bio || doctor.profileImage) && (
            <div className="mc-bento-card flex flex-col gap-5 p-6 sm:flex-row sm:items-start sm:p-8">
              {doctor.profileImage && (
                <div className="relative aspect-[4/4.5] w-24 shrink-0 overflow-hidden rounded-2xl bg-[#1256D8] sm:w-28">
                  <Image
                    src={doctor.profileImage}
                    alt={doctor.name}
                    fill
                    unoptimized
                    sizes="112px"
                    className="object-cover object-bottom"
                  />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#939390]">
                  CREDENTIALS &amp; OVERVIEW
                </span>
                {doctor.qualifications && (
                  <p className="mt-2 text-sm font-medium text-[#0D0D0D] dark:text-white">
                    {doctor.qualifications}
                  </p>
                )}
                {doctor.bio && (
                  <p className="mt-2 text-sm leading-relaxed text-[#61625E] dark:text-slate-400">
                    {doctor.bio}
                  </p>
                )}
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="mc-mini-pill inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-[#1256D8]" />
                    {doctor.location || "Online"}
                  </span>
                  {doctor.experienceYears !== undefined && (
                    <span className="mc-mini-pill">
                      {doctor.experienceYears}+ Years Experience
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Slot Picker */}
          <form onSubmit={handleBookSlot} className="mc-bento-card p-6 sm:p-8">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#939390]">
              BOOK CONSULTATION
            </span>
            <h2 className="mt-1 text-2xl font-normal tracking-[-0.03em] text-[#0D0D0D] dark:text-white">
              Select an available slot
            </h2>

            {slots.length === 0 ? (
              <p className="mt-5 rounded-2xl border border-dashed border-[#E6E6E3] p-8 text-center text-sm text-[#61625E]">
                No open slots available right now. Please check back later.
              </p>
            ) : (
              <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {slots.map((slot) => (
                  <button
                    key={slot._id}
                    type="button"
                    onClick={() => setSelectedSlotId(slot._id)}
                    className={`flex flex-col items-start rounded-2xl border p-4 text-left transition ${
                      selectedSlotId === slot._id
                        ? "border-[#1256D8] bg-[#1256D8]/5 ring-2 ring-[#1256D8]/20"
                        : "border-[#E6E6E3] bg-[#F7F7F5]/60 hover:border-[#1256D8]/50 dark:border-slate-700 dark:bg-slate-800/40"
                    }`}
                  >
                    <div className="flex w-full items-center justify-between text-xs font-medium text-[#1256D8]">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {slot.date}
                      </span>
                      <span className="mc-mini-pill inline-flex items-center gap-1">
                        <Video className="h-3 w-3" />
                        {slot.mode}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-[#0D0D0D] dark:text-white">
                      <Clock className="h-4 w-4 text-[#939390]" />
                      {slot.startTime} - {slot.endTime}
                    </div>
                    <p className="mt-1 text-xs text-[#61625E]">${slot.consultationFee}</p>
                  </button>
                ))}
              </div>
            )}

            <div className="mt-6">
              <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#61625E]">
                Symptoms or Reason for Visit (Optional)
              </label>
              <textarea
                rows={3}
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                placeholder="Briefly describe your symptoms or questions for the specialist..."
                className="mt-1.5 w-full rounded-2xl border border-[#E6E6E3] bg-[#F7F7F5] px-4 py-3 text-sm outline-none transition focus:border-[#1256D8] focus:bg-white dark:border-slate-700 dark:bg-slate-900"
              />
            </div>

            <button
              type="submit"
              disabled={booking || slots.length === 0}
              className="mt-6 rounded-full bg-[#0D0D0D] px-7 py-3 text-sm font-medium text-white transition hover:bg-[#1256D8] disabled:opacity-50"
            >
              {booking ? "Booking Appointment..." : "Confirm Slot Booking →"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}

export default function DoctorDetailPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 text-sm text-[#61625E]">
          Loading specialist details...
        </main>
      }
    >
      <DoctorDetailContent />
    </Suspense>
  );
}
