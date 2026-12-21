"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Bookmark,
  Building2,
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  Globe,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  Stethoscope,
  UserCheck,
  Video,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { PageBanner } from "@/components/PageBanner";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";
import type { AuthUser, Slot } from "@/types/auth";

type ConsultationMode = "Online" | "In-Person";
type VisitType = "First Consultation" | "Regular Follow-up" | "Urgent Assessment";

const VISIT_TYPES: { value: VisitType; desc: string }[] = [
  { value: "First Consultation", desc: "New diagnosis & baseline check" },
  { value: "Regular Follow-up", desc: "Routine progress & prescription review" },
  { value: "Urgent Assessment", desc: "Priority clinical guidance" },
];

const WEEKDAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function formatReadableDate(isoDate: string): string {
  if (!isoDate) return "";
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(dt);
}

function formatShortDate(isoDate: string): string {
  if (!isoDate) return "";
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(dt);
}

function formatTimeDisplay(hhmm: string, use24h: boolean): string {
  if (use24h) return hhmm;
  const [hStr, mStr] = hhmm.split(":");
  const h = Number(hStr);
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr} ${period}`;
}

function shiftYearMonth(yearMonth: string, delta: number): string {
  if (!yearMonth) return "";
  const [y, m] = yearMonth.split("-").map(Number);
  const totalMonths = y * 12 + (m - 1) + delta;
  const nextY = Math.floor(totalMonths / 12);
  const nextM = (totalMonths % 12) + 1;
  return `${nextY}-${String(nextM).padStart(2, "0")}`;
}

function buildCalendarCells(yearMonth: string) {
  if (!yearMonth) return [];
  const [y, m] = yearMonth.split("-").map(Number);
  const firstDay = new Date(Date.UTC(y, m - 1, 1));
  const startWeekday = firstDay.getUTCDay();
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();

  const cells: ({ iso: string; day: number } | null)[] = [];
  for (let i = 0; i < startWeekday; i++) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push({
      iso: `${y}-${String(m).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
      day,
    });
  }
  return cells;
}

function DoctorDetailContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, refreshUser } = useAuth();

  const [doctor, setDoctor] = useState<AuthUser | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [todayISO, setTodayISO] = useState("");
  const [viewYearMonth, setViewYearMonth] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedSlotId, setSelectedSlotId] = useState("");
  const [preferredMode, setPreferredMode] = useState<ConsultationMode>("Online");
  const [use24h, setUse24h] = useState(false);
  const [bookingStep, setBookingStep] = useState<"select" | "confirm">("select");

  // Patient mandatory intake fields
  const [patientNameInput, setPatientNameInput] = useState<string | null>(null);
  const [patientPhoneInput, setPatientPhoneInput] = useState<string | null>(null);
  const [visitType, setVisitType] = useState<VisitType>("First Consultation");
  const [symptoms, setSymptoms] = useState("");
  const [acceptedConsent, setAcceptedConsent] = useState(false);

  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);

  const patientName = patientNameInput ?? user?.name ?? "";
  const patientPhone = patientPhoneInput ?? user?.phone ?? "";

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

        const fetchedSlots = res.slots || [];
        const nowIso = new Date().toISOString().slice(0, 10);
        const firstOpenSlot =
          fetchedSlots.find((s) => !s.isBooked && s.date >= nowIso) ||
          fetchedSlots.find((s) => !s.isBooked) ||
          fetchedSlots[0];
        const initialDate = firstOpenSlot?.date || nowIso;

        setDoctor(res.doctor);
        // Track recently viewed doctors for the Patient Dashboard
        try {
          const key = "mediconnect_recently_viewed_v1";
          const raw = localStorage.getItem(key);
          const prev = raw ? (JSON.parse(raw) as string[]) : [];
          const next = [
            res.doctor._id,
            ...prev.filter((id) => id !== res.doctor._id),
          ].slice(0, 8);
          localStorage.setItem(key, JSON.stringify(next));
        } catch {}
        setSlots(fetchedSlots);
        setTodayISO(nowIso);
        setSelectedDate(initialDate);
        setViewYearMonth(initialDate.slice(0, 7));
        if (firstOpenSlot) {
          setPreferredMode(firstOpenSlot.mode);
        }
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

  // Precompute slot stats per date for the Cal.com monthly grid
  const dateAvailabilityMap = useMemo(() => {
    const map = new Map<string, { open: number; booked: number }>();
    for (const s of slots) {
      const current = map.get(s.date) || { open: 0, booked: 0 };
      if (s.isBooked) current.booked += 1;
      else current.open += 1;
      map.set(s.date, current);
    }
    return map;
  }, [slots]);

  const calendarCells = useMemo(
    () => buildCalendarCells(viewYearMonth),
    [viewYearMonth]
  );

  const monthHeading = useMemo(() => {
    if (!viewYearMonth) return "";
    const [y, m] = viewYearMonth.split("-").map(Number);
    return `${MONTH_NAMES[m - 1] || ""} ${y}`;
  }, [viewYearMonth]);

  const slotsForSelectedDate = useMemo(
    () =>
      slots
        .filter((s) => s.date === selectedDate)
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [slots, selectedDate]
  );

  const selectedSlot = useMemo(
    () => slots.find((s) => s._id === selectedSlotId) || null,
    [slots, selectedSlotId]
  );

  const totalOpenSlots = useMemo(
    () => slots.filter((s) => !s.isBooked).length,
    [slots]
  );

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
      toast.success(
        res.saved ? "Specialist saved to wishlist" : "Removed from wishlist"
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    }
  };

  const handleProceedToConfirm = () => {
    if (!selectedSlot || selectedSlot.isBooked) {
      toast.error("Please select an available time slot first");
      return;
    }
    setBookingStep("confirm");
  };

  const handleBookSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please sign in as a patient to book an appointment");
      router.push("/login");
      return;
    }
    if (!selectedSlot || selectedSlot.isBooked) {
      toast.error("Selected slot is no longer available");
      setBookingStep("select");
      return;
    }
    if (patientName.trim().length < 2) {
      toast.error("Please enter the patient's full name");
      return;
    }
    if (patientPhone.trim().length < 6) {
      toast.error("Please enter a valid contact phone number");
      return;
    }
    if (symptoms.trim().length < 5) {
      toast.error("Please briefly describe your symptoms or health concern");
      return;
    }
    if (!acceptedConsent) {
      toast.error("Please confirm the accuracy and medical consent checkbox");
      return;
    }

    setBooking(true);
    try {
      const bookingRes = await apiFetch<{
        success: boolean;
        appointment: { _id: string };
      }>("/appointments", {
        method: "POST",
        body: JSON.stringify({
          slotId: selectedSlot._id,
          preferredMode,
          patientName: patientName.trim(),
          patientPhone: patientPhone.trim(),
          visitType,
          symptoms: symptoms.trim(),
        }),
      });

      const checkoutRes = await apiFetch<{
        success: boolean;
        url: string;
      }>("/payments/create-checkout-session", {
        method: "POST",
        body: JSON.stringify({ appointmentId: bookingRes.appointment._id }),
      });

      if (checkoutRes.url) {
        toast.success("Redirecting to secure Stripe Checkout...");
        window.location.href = checkoutRes.url;
        return;
      }

      toast.info("Slot reserved! Complete payment from your Patient Dashboard.");
      router.push("/dashboard/patient");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Booking failed");
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return (
      <main className="flex flex-1 flex-col bg-[#FFFFFF] dark:bg-[#0B0D12]">
        <PageBanner
          eyebrow="SPECIALIST PROFILE"
          title="Loading specialist profile"
          subtitle="Fetching verified credentials and live consultation slots..."
        />
        <section className="mx-auto w-full max-w-[1160px] flex-1 space-y-6 px-4 py-12 sm:px-6 lg:px-8">
          {/* Split Profile Card Skeleton */}
          <div className="mc-bento-shell">
            <div className="mc-bento-card p-5 sm:p-8">
              <div className="grid gap-8 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <div className="mc-skeleton-cobalt relative aspect-[4/4.55] w-full overflow-hidden rounded-[22px]">
                    <div className="flex items-center justify-between p-4">
                      <div className="h-6 w-28 rounded-full bg-white/85" />
                      <div className="h-6 w-20 rounded-full bg-white/85" />
                    </div>
                    <div className="absolute inset-x-14 bottom-0 h-[62%] rounded-t-[64px] bg-white/25" />
                  </div>
                </div>
                <div className="flex flex-col justify-between py-1 lg:col-span-7">
                  <div>
                    <div className="flex flex-wrap gap-2">
                      <div className="mc-skeleton h-6 w-28 rounded-full" />
                      <div className="mc-skeleton h-6 w-32 rounded-full" />
                      <div className="mc-skeleton h-6 w-32 rounded-full" />
                    </div>
                    <div className="mc-skeleton mt-5 h-9 w-3/5 rounded-lg" />
                    <div className="mc-skeleton mt-2.5 h-4 w-4/5 rounded" />
                    <div className="mc-skeleton mt-5 h-3.5 w-full rounded" />
                    <div className="mc-skeleton mt-2 h-3.5 w-11/12 rounded" />
                    <div className="mt-6 grid gap-3 sm:grid-cols-2">
                      {Array.from({ length: 4 }).map((_, i) => (
                        <div
                          key={i}
                          className="rounded-2xl border border-[#EFEFEB] bg-[#FAF9F7] p-4 dark:border-slate-800 dark:bg-slate-900/60"
                        >
                          <div className="mc-skeleton h-3 w-28 rounded" />
                          <div className="mc-skeleton mt-2.5 h-4 w-3/4 rounded" />
                          <div className="mc-skeleton mt-1.5 h-3 w-2/3 rounded" />
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="mt-6 flex gap-3 border-t border-[#EFEFEB] pt-5 dark:border-slate-800">
                    <div className="mc-skeleton h-10 w-48 rounded-full" />
                    <div className="mc-skeleton h-10 w-40 rounded-full" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Cal.com Scheduler Skeleton */}
          <div className="mc-bento-shell">
            <div className="overflow-hidden rounded-[22px] border border-[#E6E6E3] bg-white dark:border-slate-800 dark:bg-[#11141B]">
              <div className="border-b border-[#EFEFEB] bg-[#FAF9F7] px-6 py-4 dark:border-slate-800 dark:bg-slate-900/70">
                <div className="mc-skeleton h-3 w-40 rounded" />
                <div className="mc-skeleton mt-2 h-6 w-72 rounded" />
              </div>
              <div className="grid divide-y divide-[#EFEFEB] lg:grid-cols-12 lg:divide-x lg:divide-y-0 dark:divide-slate-800">
                <div className="space-y-4 p-6 lg:col-span-4">
                  <div className="flex items-center gap-3">
                    <div className="mc-skeleton h-11 w-11 rounded-full" />
                    <div className="space-y-2">
                      <div className="mc-skeleton h-4 w-32 rounded" />
                      <div className="mc-skeleton h-3 w-40 rounded" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 pt-2">
                    <div className="mc-skeleton h-20 rounded-2xl" />
                    <div className="mc-skeleton h-20 rounded-2xl" />
                  </div>
                  <div className="space-y-2.5 pt-2">
                    <div className="mc-skeleton h-3.5 w-3/4 rounded" />
                    <div className="mc-skeleton h-3.5 w-2/3 rounded" />
                    <div className="mc-skeleton h-3.5 w-1/2 rounded" />
                  </div>
                </div>
                <div className="p-6 lg:col-span-5">
                  <div className="flex justify-between">
                    <div className="mc-skeleton h-5 w-32 rounded" />
                    <div className="flex gap-1.5">
                      <div className="mc-skeleton h-8 w-8 rounded-lg" />
                      <div className="mc-skeleton h-8 w-8 rounded-lg" />
                    </div>
                  </div>
                  <div className="mt-6 grid grid-cols-7 gap-2">
                    {Array.from({ length: 28 }).map((_, i) => (
                      <div key={i} className="mc-skeleton aspect-square rounded-xl" />
                    ))}
                  </div>
                </div>
                <div className="space-y-2.5 bg-[#FCFBF9] p-6 lg:col-span-3 dark:bg-slate-900/40">
                  <div className="mc-skeleton h-5 w-24 rounded" />
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="mc-skeleton h-11 w-full rounded-xl" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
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
        subtitle={`${doctor.location || "Dhaka, Bangladesh"} · Consultation Fee $${doctor.consultationFee ?? 0}`}
      >
        <div className="flex flex-wrap items-center justify-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-medium text-[#0D0D0D] shadow-[0_4px_14px_rgba(13,13,13,0.1)]">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {doctor.averageRating ? doctor.averageRating.toFixed(2) : "New"} (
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

      <section className="mx-auto w-full max-w-[1160px] flex-1 space-y-6 px-4 py-12 sm:px-6 lg:px-8">
        {/* Card 1: Split Editorial Specialist Showcase inside Bento Border */}
        <div className="mc-bento-shell">
          <div className="mc-bento-card p-5 sm:p-8">
            <div className="grid items-stretch gap-8 lg:grid-cols-12">
              {/* Left: Large Cobalt-Blue Studio Portrait */}
              <div className="lg:col-span-5">
                <div className="relative aspect-[4/4.55] w-full overflow-hidden rounded-[22px] bg-[#1256D8]">
                  {doctor.profileImage ? (
                    <Image
                      src={doctor.profileImage}
                      alt={doctor.name}
                      fill
                      unoptimized
                      sizes="(max-width: 1024px) 100vw, 440px"
                      className="object-cover object-bottom"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#1256D8] text-6xl font-medium text-white/30">
                      {doctor.name.charAt(0).toUpperCase()}
                    </div>
                  )}

                  {/* Solid Pure-White Headroom Pills */}
                  <div className="pointer-events-none absolute inset-x-4 top-4 flex items-center justify-between gap-2">
                    {doctor.isVerified ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-[11px] font-medium text-[#0D0D0D] shadow-[0_4px_14px_rgba(13,13,13,0.12)]">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#1256D8]" />
                        Verified Specialist
                      </span>
                    ) : (
                      <span />
                    )}

                    <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-[11.5px] font-medium text-[#0D0D0D] shadow-[0_4px_14px_rgba(13,13,13,0.12)]">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      {doctor.averageRating ? doctor.averageRating.toFixed(2) : "New"}
                      {doctor.totalReviews > 0 && (
                        <span className="text-[#61625E]">({doctor.totalReviews})</span>
                      )}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right: Complete Specialist Credentials, Hospital Affiliations & Clinical Bio */}
              <div className="flex flex-col justify-between py-1 lg:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center rounded-full bg-[#1256D8]/10 px-3.5 py-1 text-xs font-medium text-[#1256D8] dark:bg-blue-500/15 dark:text-blue-300">
                      {doctor.department || "General Medicine"}
                    </span>
                    {doctor.licenseNumber && (
                      <span className="mc-mini-pill font-mono text-[11px]">
                        License: {doctor.licenseNumber}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-medium text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/50 dark:text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      {totalOpenSlots} open slots available
                    </span>
                  </div>

                  <h2 className="mt-4 text-3xl font-medium tracking-[-0.03em] text-[#0D0D0D] sm:text-4xl dark:text-white">
                    {doctor.name}
                  </h2>

                  {doctor.qualifications && (
                    <p className="mt-1.5 text-[15px] font-medium text-[#4A4B47] dark:text-slate-300">
                      {doctor.qualifications}
                    </p>
                  )}

                  {doctor.bio && (
                    <p className="mt-4 text-[14.5px] leading-relaxed text-[#61625E] dark:text-slate-400">
                      {doctor.bio}
                    </p>
                  )}

                  {/* Practice Details Grid */}
                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl border border-[#EFEFEB] bg-[#FAF9F7] p-4 dark:border-slate-800 dark:bg-slate-900/60">
                      <div className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#939390]">
                        <Building2 className="h-3.5 w-3.5 text-[#1256D8]" />
                        Hospital &amp; Clinic
                      </div>
                      <p className="mt-1.5 text-sm font-medium text-[#0D0D0D] dark:text-white">
                        {doctor.clinicAffiliation || "MediConnect Telehealth Clinic"}
                      </p>
                      <p className="mt-0.5 text-xs text-[#61625E]">
                        Attending Specialist · Accredited Practice
                      </p>
                    </div>

                    <div className="rounded-2xl border border-[#EFEFEB] bg-[#FAF9F7] p-4 dark:border-slate-800 dark:bg-slate-900/60">
                      <div className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#939390]">
                        <MapPin className="h-3.5 w-3.5 text-[#1256D8]" />
                        Location &amp; Care Modes
                      </div>
                      <p className="mt-1.5 text-sm font-medium text-[#0D0D0D] dark:text-white">
                        {doctor.location || "Dhaka, Bangladesh"}
                      </p>
                      <p className="mt-0.5 text-xs text-[#61625E]">
                        Online Video &amp; In-Clinic Consultations
                      </p>
                    </div>

                    <div className="rounded-2xl border border-[#EFEFEB] bg-[#FAF9F7] p-4 dark:border-slate-800 dark:bg-slate-900/60">
                      <div className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#939390]">
                        <Award className="h-3.5 w-3.5 text-[#1256D8]" />
                        Clinical Experience
                      </div>
                      <p className="mt-1.5 text-sm font-medium text-[#0D0D0D] dark:text-white">
                        {doctor.experienceYears ?? 5}+ Years Active Practice
                      </p>
                      <p className="mt-0.5 text-xs text-[#61625E]">
                        {doctor.totalReviews || 0}+ verified patient consultations
                      </p>
                    </div>

                    <div className="rounded-2xl border border-[#EFEFEB] bg-[#FAF9F7] p-4 dark:border-slate-800 dark:bg-slate-900/60">
                      <div className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#939390]">
                        <CreditCard className="h-3.5 w-3.5 text-[#1256D8]" />
                        Consultation Fee
                      </div>
                      <p className="mt-1.5 text-sm font-semibold text-[#0D0D0D] dark:text-white">
                        ${doctor.consultationFee ?? 0}{" "}
                        <span className="text-xs font-normal text-[#61625E]">
                          / 30-min session
                        </span>
                      </p>
                      <p className="mt-0.5 text-xs text-[#61625E]">
                        Transparent pricing · Zero booking surcharge
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#EFEFEB] pt-5 dark:border-slate-800">
                  <a
                    href="#book-consultation"
                    className="inline-flex items-center gap-2 rounded-full bg-[#1256D8] px-6 py-3 text-xs font-medium text-white shadow-[0_6px_18px_rgba(18,86,216,0.22)] transition hover:bg-[#0D46B8]"
                  >
                    <CalendarIcon className="h-3.5 w-3.5" />
                    Schedule Appointment Below
                  </a>
                  <Link
                    href="/ai-assistant"
                    className="mc-mini-pill inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium transition hover:border-[#1256D8] hover:text-[#1256D8]"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#1256D8]" />
                    Run AI Symptom Check
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Card 2: Cal.com-Style Scheduling & Mandatory Intake Section inside Bento Shell */}
        <div id="book-consultation" className="mc-bento-shell scroll-mt-24">
          <div className="overflow-hidden rounded-[22px] border border-[#E6E6E3] bg-white dark:border-slate-800 dark:bg-[#11141B]">
            {/* Top Cal.com Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EFEFEB] bg-[#FAF9F7] px-6 py-4 dark:border-slate-800 dark:bg-slate-900/70">
              <div>
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#939390]">
                  CALENDAR SCHEDULER · BOOK CONSULTATION
                </span>
                <h2 className="mt-0.5 text-xl font-normal tracking-[-0.03em] text-[#0D0D0D] sm:text-2xl dark:text-white">
                  {bookingStep === "select"
                    ? "Select date, consultation mode & time slot"
                    : "Complete mandatory patient intake to confirm"}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs">
                <div className="flex items-center gap-3 text-[#61625E]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    Available
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#D0D1CC]" />
                    Unavailable
                  </span>
                </div>
                <span className="rounded-full border border-[#E2E2DD] bg-white px-3 py-1 font-mono text-[11px] font-semibold text-[#0D0D0D] dark:border-slate-700 dark:bg-slate-800 dark:text-white">
                  Step {bookingStep === "select" ? "1" : "2"} of 2
                </span>
              </div>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              {bookingStep === "select" ? (
                /* Cal.com 3-Pane Scheduling Grid */
                <motion.div
                  key="booking-step-1"
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className="grid divide-y divide-[#EFEFEB] lg:grid-cols-12 lg:divide-x lg:divide-y-0 dark:divide-slate-800"
                >
                {/* Pane 1: Doctor Summary, Patient Meet Mode Choice & Metadata */}
                <div className="min-w-0 p-4 sm:p-6 lg:col-span-4">
                  <div className="flex items-center gap-3">
                    <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full bg-[#1256D8]">
                      {doctor.profileImage ? (
                        <Image
                          src={doctor.profileImage}
                          alt={doctor.name}
                          fill
                          unoptimized
                          sizes="44px"
                          className="object-cover object-top"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-sm font-semibold text-white">
                          {doctor.name.charAt(0)}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#0D0D0D] dark:text-white">
                        {doctor.name}
                      </p>
                      <p className="truncate text-xs text-[#61625E]">
                        {doctor.department} · {doctor.clinicAffiliation}
                      </p>
                    </div>
                  </div>

                  {/* Interactive Meeting Format Toggle */}
                  <div className="mt-6">
                    <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#939390]">
                      Choose Meeting Mode *
                    </span>
                    <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setPreferredMode("Online")}
                        className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition ${
                          preferredMode === "Online"
                            ? "border-[#1256D8] bg-[#1256D8] text-white shadow-[0_6px_18px_rgba(18,86,216,0.2)]"
                            : "border-[#E6E6E3] bg-[#FAF9F7] text-[#0D0D0D] hover:border-[#1256D8]/50 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        }`}
                      >
                        <Video className="h-4 w-4" />
                        <span className="mt-2 text-xs font-semibold">Online Meet</span>
                        <span
                          className={`mt-0.5 text-[10.5px] ${
                            preferredMode === "Online" ? "text-white/80" : "text-[#61625E]"
                          }`}
                        >
                          Encrypted Video
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPreferredMode("In-Person")}
                        className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition ${
                          preferredMode === "In-Person"
                            ? "border-[#1256D8] bg-[#1256D8] text-white shadow-[0_6px_18px_rgba(18,86,216,0.2)]"
                            : "border-[#E6E6E3] bg-[#FAF9F7] text-[#0D0D0D] hover:border-[#1256D8]/50 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        }`}
                      >
                        <Building2 className="h-4 w-4" />
                        <span className="mt-2 text-xs font-semibold">In-Person</span>
                        <span
                          className={`mt-0.5 text-[10.5px] ${
                            preferredMode === "In-Person" ? "text-white/80" : "text-[#61625E]"
                          }`}
                        >
                          Clinic Visit
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Cal.com Metadata Stack */}
                  <div className="mt-6 space-y-3 border-t border-[#EFEFEB] pt-5 text-[13px] text-[#4A4B47] dark:border-slate-800 dark:text-slate-300">
                    <div className="flex items-center gap-2.5">
                      <Clock className="h-4 w-4 shrink-0 text-[#939390]" />
                      <span>30 min consultation session</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Stethoscope className="h-4 w-4 shrink-0 text-[#939390]" />
                      <span>
                        Selected format:{" "}
                        <strong className="font-semibold text-[#0D0D0D] dark:text-white">
                          {preferredMode === "Online"
                            ? "Online Video Call"
                            : `In-Person (${doctor.location || "Clinic"})`}
                        </strong>
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <CreditCard className="h-4 w-4 shrink-0 text-[#939390]" />
                      <span>
                        Consultation Fee:{" "}
                        <strong className="font-semibold text-[#0D0D0D] dark:text-white">
                          ${selectedSlot?.consultationFee ?? doctor.consultationFee ?? 0}
                        </strong>
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Globe className="h-4 w-4 shrink-0 text-[#939390]" />
                      <span>Asia/Dhaka (GMT+6)</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <ShieldCheck className="h-4 w-4 shrink-0 text-[#1256D8]" />
                      <span className="text-xs text-[#61625E]">
                        Collision-free real-time slot protection
                      </span>
                    </div>
                  </div>
                </div>

                {/* Pane 2: Interactive Cal.com Monthly Calendar */}
                <div className="min-w-0 p-4 sm:p-6 lg:col-span-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-medium text-[#0D0D0D] dark:text-white">
                      {monthHeading}
                    </h3>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setViewYearMonth((prev) => shiftYearMonth(prev, -1))
                        }
                        aria-label="Previous month"
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E6E6E3] bg-[#FAF9F7] text-[#4A4B47] transition hover:border-[#1256D8] hover:text-[#1256D8] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setViewYearMonth((prev) => shiftYearMonth(prev, 1))
                        }
                        aria-label="Next month"
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E6E6E3] bg-[#FAF9F7] text-[#4A4B47] transition hover:border-[#1256D8] hover:text-[#1256D8] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Weekday Labels */}
                  <div className="mt-5 grid grid-cols-7 gap-1 text-center sm:gap-1.5">
                    {WEEKDAYS.map((day) => (
                      <div
                        key={day}
                        className="py-1 font-mono text-[10px] font-semibold tracking-[0.06em] text-[#939390] sm:tracking-[0.1em]"
                      >
                        {day}
                      </div>
                    ))}
                  </div>

                  {/* Day Tiles */}
                  <div className="mt-2 grid grid-cols-7 gap-1 sm:gap-1.5">
                    {calendarCells.map((cell, idx) => {
                      if (!cell) {
                        return <div key={`empty-${idx}`} className="aspect-square" />;
                      }
                      const stats = dateAvailabilityMap.get(cell.iso);
                      const isPast = Boolean(todayISO && cell.iso < todayISO);
                      const hasSlots = Boolean(stats && (stats.open > 0 || stats.booked > 0));
                      const hasAvailable = Boolean(stats && stats.open > 0 && !isPast);
                      const isSelected = selectedDate === cell.iso;

                      return (
                        <button
                          key={cell.iso}
                          type="button"
                          disabled={!hasSlots || isPast}
                          onClick={() => {
                            setSelectedDate(cell.iso);
                            setSelectedSlotId("");
                          }}
                          title={
                            isPast
                              ? "Past date"
                              : hasAvailable
                                ? `${stats?.open} available slot(s)`
                                : stats && stats.booked > 0
                                  ? "All slots booked"
                                  : "Unavailable"
                          }
                          className={`relative flex aspect-square flex-col items-center justify-center rounded-xl text-[13px] font-medium transition ${
                            isSelected
                              ? "bg-[#1256D8] text-white shadow-[0_6px_16px_rgba(18,86,216,0.28)]"
                              : hasAvailable
                                ? "border border-[#DCE5F9] bg-[#F3F6FD] text-[#0D0D0D] hover:border-[#1256D8] hover:text-[#1256D8] dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-white"
                                : stats && stats.booked > 0 && !isPast
                                  ? "border border-[#EFEFEB] bg-[#F5F5F3] text-[#939390]"
                                  : "cursor-not-allowed text-[#C4C5BF] dark:text-slate-600"
                          }`}
                        >
                          <span>{cell.day}</span>
                          {hasAvailable && (
                            <span
                              className={`mt-0.5 h-1 w-1 rounded-full ${
                                isSelected ? "bg-white" : "bg-[#1256D8]"
                              }`}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Selected Day Quick Status */}
                  <div className="mt-5 flex items-center justify-between rounded-xl border border-[#EFEFEB] bg-[#FAF9F7] px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-900/50">
                    <span className="font-medium text-[#0D0D0D] dark:text-white">
                      {selectedDate ? formatReadableDate(selectedDate) : "Select a date"}
                    </span>
                    {selectedDate && (
                      <span className="font-mono text-[11px] text-[#61625E]">
                        {dateAvailabilityMap.get(selectedDate)?.open ?? 0} open ·{" "}
                        {dateAvailabilityMap.get(selectedDate)?.booked ?? 0} booked
                      </span>
                    )}
                  </div>
                </div>

                {/* Pane 3: Available & Unavailable Time Slots for Selected Date */}
                <div className="flex min-w-0 flex-col justify-between bg-[#FCFBF9] p-4 sm:p-6 lg:col-span-3 dark:bg-slate-900/40">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-[#0D0D0D] dark:text-white">
                        {selectedDate ? formatShortDate(selectedDate) : "Time Slots"}
                      </span>

                      {/* Signature Cal.com 12h / 24h Sliding Toggle */}
                      <div className="relative inline-flex rounded-lg border border-[#E6E6E3] bg-white p-0.5 text-[11px] font-medium dark:border-slate-700 dark:bg-slate-800">
                        {[
                          { label: "12h", val: false },
                          { label: "24h", val: true },
                        ].map((fmt) => {
                          const active = use24h === fmt.val;
                          return (
                            <button
                              key={fmt.label}
                              type="button"
                              onClick={() => setUse24h(fmt.val)}
                              className={`relative z-10 rounded-md px-3 py-1.5 transition-colors ${
                                active
                                  ? "text-white dark:text-[#0D0D0D]"
                                  : "text-[#61625E] hover:text-[#0D0D0D]"
                              }`}
                            >
                              {active && (
                                <motion.span
                                  layoutId="booking-time-format-pill"
                                  transition={{
                                    type: "spring",
                                    stiffness: 460,
                                    damping: 34,
                                  }}
                                  className="absolute inset-0 -z-10 rounded-md bg-[#0D0D0D] dark:bg-white"
                                />
                              )}
                              {fmt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="mt-4 max-h-[340px] space-y-2.5 overflow-y-auto pr-1">
                      {slotsForSelectedDate.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-[#E2E2DD] bg-white p-6 text-center text-xs text-[#61625E] dark:border-slate-700 dark:bg-slate-900">
                          No slots configured on this day. Pick any highlighted date on the
                          calendar.
                        </div>
                      ) : (
                        slotsForSelectedDate.map((slot) => {
                          const isSelected = selectedSlotId === slot._id;
                          if (slot.isBooked) {
                            return (
                              <div
                                key={slot._id}
                                aria-disabled="true"
                                className="flex w-full cursor-not-allowed items-center justify-between rounded-xl border border-[#EAEAE5] bg-[#F3F3EF] px-3.5 py-3 text-left opacity-75 dark:border-slate-800 dark:bg-slate-900/70"
                              >
                                <span className="text-xs font-medium text-[#939390] line-through">
                                  {formatTimeDisplay(slot.startTime, use24h)}
                                </span>
                                <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[#939390] dark:bg-slate-800">
                                  Unavailable
                                </span>
                              </div>
                            );
                          }

                          return (
                            <button
                              key={slot._id}
                              type="button"
                              onClick={() => setSelectedSlotId(slot._id)}
                              className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-3 text-left transition ${
                                isSelected
                                  ? "border-[#1256D8] bg-[#1256D8] text-white shadow-[0_6px_16px_rgba(18,86,216,0.24)]"
                                  : "border-[#DCE5F9] bg-white text-[#0D0D0D] hover:border-[#1256D8] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <span
                                  className={`h-2 w-2 rounded-full ${
                                    isSelected ? "bg-white" : "bg-emerald-500"
                                  }`}
                                />
                                <span className="text-xs font-semibold">
                                  {formatTimeDisplay(slot.startTime, use24h)}
                                </span>
                              </div>
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-medium ${
                                  isSelected
                                    ? "bg-white/20 text-white"
                                    : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                                }`}
                              >
                                {isSelected ? "Selected" : "Available"}
                              </span>
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>

                  {/* Proceed Action */}
                  <div className="mt-5 border-t border-[#EFEFEB] pt-4 dark:border-slate-800">
                    <button
                      type="button"
                      disabled={!selectedSlot || selectedSlot.isBooked}
                      onClick={handleProceedToConfirm}
                      className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0D0D0D] px-4 py-3 text-xs font-medium text-white transition hover:bg-[#1256D8] disabled:cursor-not-allowed disabled:opacity-40 dark:bg-white dark:text-[#0D0D0D] dark:hover:bg-[#1256D8] dark:hover:text-white"
                    >
                      {selectedSlot
                        ? `Continue (${formatTimeDisplay(selectedSlot.startTime, use24h)})`
                        : "Select an available time"}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                </motion.div>
              ) : (
                /* Step 2: Cal.com 2-Column Mandatory Intake & Booking Confirmation */
                <motion.form
                  key="booking-step-2"
                  initial={{ opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 18 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  onSubmit={handleBookSlot}
                  className="grid divide-y divide-[#EFEFEB] lg:grid-cols-12 lg:divide-x lg:divide-y-0 dark:divide-slate-800"
                >
                {/* Left Column: Booking Summary, Meet Mode Switcher & Price Breakdown */}
                <div className="bg-[#FAF9F7] p-6 sm:p-8 lg:col-span-5 dark:bg-slate-900/50">
                  <button
                    type="button"
                    onClick={() => setBookingStep("select")}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1256D8] transition hover:underline"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Back to calendar &amp; time slots
                  </button>

                  <div className="mt-5 flex items-center gap-3.5">
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl bg-[#1256D8]">
                      {doctor.profileImage ? (
                        <Image
                          src={doctor.profileImage}
                          alt={doctor.name}
                          fill
                          unoptimized
                          sizes="56px"
                          className="object-cover object-top"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center font-semibold text-white">
                          {doctor.name.charAt(0)}
                        </span>
                      )}
                    </div>
                    <div>
                      <p className="text-base font-semibold text-[#0D0D0D] dark:text-white">
                        {doctor.name}
                      </p>
                      <p className="text-xs text-[#61625E]">
                        {doctor.department} · {doctor.clinicAffiliation}
                      </p>
                    </div>
                  </div>

                  {/* Locked Date & Time Details */}
                  {selectedSlot && (
                    <div className="mt-6 space-y-3 rounded-2xl border border-[#E6E6E3] bg-white p-4 text-xs dark:border-slate-700 dark:bg-slate-900">
                      <div className="flex items-center justify-between">
                        <span className="text-[#61625E]">Date</span>
                        <span className="font-semibold text-[#0D0D0D] dark:text-white">
                          {formatReadableDate(selectedSlot.date)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#61625E]">Time Slot</span>
                        <span className="font-semibold text-[#0D0D0D] dark:text-white">
                          {formatTimeDisplay(selectedSlot.startTime, use24h)} –{" "}
                          {formatTimeDisplay(selectedSlot.endTime, use24h)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[#61625E]">Meeting Mode</span>
                        <div className="inline-flex rounded-full border border-[#E6E6E3] bg-[#FAF9F7] p-0.5 dark:border-slate-700 dark:bg-slate-800">
                          {(["Online", "In-Person"] as ConsultationMode[]).map((m) => (
                            <button
                              key={m}
                              type="button"
                              onClick={() => setPreferredMode(m)}
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition ${
                                preferredMode === m
                                  ? "bg-[#1256D8] text-white"
                                  : "text-[#61625E]"
                              }`}
                            >
                              {m}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Price Summary */}
                  <div className="mt-4 rounded-2xl border border-[#DCE5F9] bg-[#F3F6FD] p-4 dark:border-blue-900/50 dark:bg-blue-950/30">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#1256D8]">
                      FEE SUMMARY
                    </span>
                    <div className="mt-2.5 space-y-1.5 text-xs text-[#4A4B47] dark:text-slate-300">
                      <div className="flex items-center justify-between">
                        <span>Specialist Consultation</span>
                        <span>
                          ${selectedSlot?.consultationFee ?? doctor.consultationFee ?? 0}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Platform Service Fee</span>
                        <span>$0</span>
                      </div>
                      <div className="flex items-center justify-between border-t border-[#DCE5F9] pt-2 text-sm font-semibold text-[#0D0D0D] dark:border-blue-900/40 dark:text-white">
                        <span>Total Consultation Fee</span>
                        <span>
                          ${selectedSlot?.consultationFee ?? doctor.consultationFee ?? 0}
                        </span>
                      </div>
                    </div>
                    <p className="mt-2.5 text-[11px] leading-relaxed text-[#61625E] dark:text-slate-400">
                      Confirming locks your time slot immediately. Complete secure checkout
                      from your Patient Dashboard to confirm the consultation.
                    </p>
                  </div>
                </div>

                {/* Right Column: Mandatory Patient Details Form */}
                <div className="p-6 sm:p-8 lg:col-span-7">
                  <h3 className="text-lg font-medium text-[#0D0D0D] dark:text-white">
                    Patient Information &amp; Clinical Notes
                  </h3>
                  <p className="mt-1 text-xs text-[#61625E]">
                    All fields marked with <span className="text-rose-500">*</span> are
                    mandatory to finalize your specialist booking.
                  </p>

                  <div className="mt-6 space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      {/* Patient Name */}
                      <div>
                        <label
                          htmlFor="mc-patient-name"
                          className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#61625E]"
                        >
                          <UserCheck className="h-3.5 w-3.5 text-[#1256D8]" />
                          Patient Full Name <span className="text-rose-500">*</span>
                        </label>
                        <input
                          id="mc-patient-name"
                          type="text"
                          required
                          minLength={2}
                          value={patientName}
                          onChange={(e) => setPatientNameInput(e.target.value)}
                          placeholder="e.g. Ayesha Siddiqua"
                          className="mt-1.5 w-full rounded-xl border border-[#E6E6E3] bg-[#FAF9F7] px-4 py-2.5 text-sm outline-none transition focus:border-[#1256D8] focus:bg-white dark:border-slate-700 dark:bg-slate-900"
                        />
                      </div>

                      {/* Contact Phone */}
                      <div>
                        <label
                          htmlFor="mc-patient-phone"
                          className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#61625E]"
                        >
                          <Phone className="h-3.5 w-3.5 text-[#1256D8]" />
                          Contact Number <span className="text-rose-500">*</span>
                        </label>
                        <input
                          id="mc-patient-phone"
                          type="tel"
                          required
                          minLength={6}
                          value={patientPhone}
                          onChange={(e) => setPatientPhoneInput(e.target.value)}
                          placeholder="+880 1XXX-XXXXXX"
                          className="mt-1.5 w-full rounded-xl border border-[#E6E6E3] bg-[#FAF9F7] px-4 py-2.5 text-sm outline-none transition focus:border-[#1256D8] focus:bg-white dark:border-slate-700 dark:bg-slate-900"
                        />
                      </div>
                    </div>

                    {/* Visit Regularity / Category */}
                    <div>
                      <span className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#61625E]">
                        Visit Regularity / Care Type{" "}
                        <span className="text-rose-500">*</span>
                      </span>
                      <div className="mt-2 grid gap-2.5 sm:grid-cols-3">
                        {VISIT_TYPES.map((vt) => {
                          const active = visitType === vt.value;
                          return (
                            <button
                              key={vt.value}
                              type="button"
                              onClick={() => setVisitType(vt.value)}
                              className={`rounded-xl border p-3 text-left transition ${
                                active
                                  ? "border-[#1256D8] bg-[#F3F6FD] ring-1 ring-[#1256D8] dark:bg-blue-950/40"
                                  : "border-[#E6E6E3] bg-[#FAF9F7] hover:border-[#1256D8]/50 dark:border-slate-700 dark:bg-slate-900"
                              }`}
                            >
                              <p className="text-xs font-semibold text-[#0D0D0D] dark:text-white">
                                {vt.value}
                              </p>
                              <p className="mt-0.5 text-[11px] text-[#61625E]">{vt.desc}</p>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Symptoms / Syndrome Mandatory Description */}
                    <div>
                      <label
                        htmlFor="mc-symptoms"
                        className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#61625E]"
                      >
                        Symptoms / Syndrome Summary{" "}
                        <span className="text-rose-500">*</span>
                      </label>
                      <textarea
                        id="mc-symptoms"
                        rows={4}
                        required
                        minLength={5}
                        value={symptoms}
                        onChange={(e) => setSymptoms(e.target.value)}
                        placeholder="Describe your symptoms, duration, medications, or key questions for the specialist..."
                        className="mt-1.5 w-full rounded-2xl border border-[#E6E6E3] bg-[#FAF9F7] px-4 py-3 text-sm outline-none transition focus:border-[#1256D8] focus:bg-white dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>

                    {/* Regulatory / Privacy Consent */}
                    <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#EFEFEB] bg-[#FAF9F7] p-3.5 text-xs text-[#4A4B47] dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300">
                      <input
                        type="checkbox"
                        required
                        checked={acceptedConsent}
                        onChange={(e) => setAcceptedConsent(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded border-[#D0D1CC] text-[#1256D8] focus:ring-[#1256D8]"
                      />
                      <span>
                        I confirm that the patient name, contact number, and clinical
                        symptoms provided above are accurate and consent to MediConnect&apos;s
                        telehealth booking guidelines.{" "}
                        <span className="text-rose-500">*</span>
                      </span>
                    </label>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFEFEB] pt-5 dark:border-slate-800">
                    {!user ? (
                      <div className="flex w-full flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3">
                        <span className="text-xs font-medium text-amber-900">
                          Sign in as a Patient to finalize this appointment.
                        </span>
                        <Link
                          href="/login"
                          className="rounded-full bg-[#1256D8] px-5 py-2 text-xs font-medium text-white transition hover:bg-[#0D46B8]"
                        >
                          Sign in to Book →
                        </Link>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => setBookingStep("select")}
                          className="mc-mini-pill px-4 py-2.5 text-xs font-medium"
                        >
                          ← Change Time
                        </button>
                        <button
                          type="submit"
                          disabled={booking}
                          className="group inline-flex items-center gap-2 rounded-full bg-[#1256D8] px-7 py-3 text-sm font-medium text-white shadow-[0_8px_22px_rgba(18,86,216,0.28)] transition hover:bg-[#0D46B8] disabled:opacity-50"
                        >
                          <span>
                            {booking
                              ? "Opening Stripe Checkout..."
                              : `Confirm & Pay · $${selectedSlot?.consultationFee ?? doctor.consultationFee ?? 0}`}
                          </span>
                          {!booking && (
                            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                          )}
                        </button>
                      </>
                    )}
                  </div>
                </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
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
