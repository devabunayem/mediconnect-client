"use client";

import {
  ArrowRight,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  CreditCard,
  MapPin,
  Search,
  ShieldCheck,
  Star,
  Stethoscope,
  UserCheck,
  Users,
  Video,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { AuthUser, Department } from "@/types/auth";

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Find a Specialist",
    description:
      "Search verified doctors and clinics by medical department, city, or consultation fee.",
    icon: Search,
  },
  {
    step: "02",
    title: "Pick an Available Slot",
    description:
      "Inspect real-time consultation schedules and choose In-Person or Online video care.",
    icon: Calendar,
  },
  {
    step: "03",
    title: "Instant Secure Payment",
    description:
      "Confirm your guaranteed appointment slot with encrypted online payment verification.",
    icon: CreditCard,
  },
  {
    step: "04",
    title: "Get Consultation",
    description:
      "Connect with your specialist, receive digital prescriptions, and download notes.",
    icon: Video,
  },
];

const HERO_METRICS = [
  { label: "Happy Patients", value: "10K+", icon: Users },
  { label: "Expert Doctors", value: "5K+", icon: UserCheck },
  { label: "Trusted Clinics", value: "1K+", icon: Building2 },
];

export default function HomePage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [locationQuery, setLocationQuery] = useState("");
  const [departments, setDepartments] = useState<Department[]>([]);
  const [featuredDoctors, setFeaturedDoctors] = useState<AuthUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadHomeData() {
      try {
        const [deptRes, docRes] = await Promise.all([
          apiFetch<{ success: boolean; departments: Department[] }>("/departments"),
          apiFetch<{ success: boolean; doctors: AuthUser[] }>(
            "/doctors?featured=true&limit=6"
          ),
        ]);
        if (!active) return;
        setDepartments(deptRes.departments || []);
        setFeaturedDoctors(docRes.doctors || []);
      } catch {
        // Backend may not be running during static build
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set("search", searchQuery.trim());
    if (locationQuery.trim()) params.set("location", locationQuery.trim());
    router.push(`/doctors?${params.toString()}`);
  };

  const spotlightDoctor = featuredDoctors[0];

  return (
    <main className="flex flex-1 flex-col">
      {/* Hero Section matching MediConnect Reference Design */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#f8fbff] via-[#eef6ff] to-[#e2effd] dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        {/* Decorative background blobs & curved arc */}
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-gradient-to-tr from-blue-500/30 to-sky-300/20 blur-2xl" />
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-gradient-to-bl from-blue-500/25 to-sky-300/15 blur-2xl" />
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full opacity-35 dark:opacity-15"
          viewBox="0 0 1440 700"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M420 -40 C 320 260, 480 540, 760 740"
            stroke="#60a5fa"
            strokeWidth="1.2"
          />
          <path
            d="M-40 520 C 140 580, 260 660, 340 740"
            stroke="#38bdf8"
            strokeWidth="1.5"
          />
        </svg>

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16 lg:px-8">
          {/* Left Column */}
          <div className="z-10 lg:col-span-6">
            <div className="inline-flex items-center gap-3">
              <img
                src="/images/mediconnect-icon.png"
                alt="MediConnect Icon"
                className="h-11 w-11 object-contain"
              />
              <div>
                <p className="text-lg font-extrabold tracking-wide text-blue-600 dark:text-blue-400">
                  MEDICONNECT
                </p>
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  Better Care, Better Connect.
                </p>
              </div>
            </div>

            <h1 className="mt-6 text-4xl font-extrabold leading-[1.12] tracking-tight text-[#13233b] sm:text-5xl lg:text-[54px] dark:text-white">
              Healthcare, <br />
              <span className="text-[#0b75f0] dark:text-blue-400">Connected</span> to
              You.
            </h1>

            <p className="mt-4 max-w-lg text-base text-slate-600 sm:text-lg dark:text-slate-300">
              Find trusted doctors, explore clinics and book your care with ease.
            </p>

            {/* Primary & Secondary Pill CTAs */}
            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <Link
                href="/doctors"
                className="inline-flex items-center gap-2 rounded-full bg-[#0b75f0] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-700"
              >
                Find a Doctor
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/doctors?location="
                className="inline-flex items-center rounded-full border border-slate-300 bg-white/90 px-7 py-3.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-blue-500 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                Explore Clinics
              </Link>
            </div>

            {/* Compact Quick Search Bar */}
            <form
              onSubmit={handleHeroSearch}
              className="mt-6 flex max-w-xl flex-col gap-2 rounded-2xl border border-blue-100 bg-white/90 p-2 shadow-md backdrop-blur-sm sm:flex-row dark:border-slate-800 dark:bg-slate-900/90"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Specialty, doctor, or symptom..."
                  className="w-full rounded-xl bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div className="relative sm:w-40">
                <MapPin className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={locationQuery}
                  onChange={(e) => setLocationQuery(e.target.value)}
                  placeholder="City"
                  className="w-full rounded-xl bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-[#0b75f0] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Search
              </button>
            </form>

            {/* 3 Trust Metrics */}
            <div className="mt-8 flex flex-wrap items-center gap-6 sm:gap-8">
              {HERO_METRICS.map((metric) => {
                const Icon = metric.icon;
                return (
                  <div key={metric.label} className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-200/80 bg-white/80 text-blue-600 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-blue-400">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-base font-extrabold text-[#13233b] dark:text-white">
                        {metric.value}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {metric.label}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Consultation Photo + 3 Floating Glassmorphic Cards */}
          <div className="relative lg:col-span-6">
            <div className="relative mx-auto max-w-2xl overflow-hidden rounded-3xl shadow-xl lg:shadow-none">
              <img
                src="/images/hero-doctor.jpg"
                alt="Doctor consulting with patient at MediConnect"
                className="h-[380px] w-full object-cover object-center sm:h-[460px] lg:rounded-3xl"
              />
              {/* Soft left fade so photo melts into the hero background */}
              <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-28 bg-gradient-to-r from-[#eaf3fe] to-transparent lg:block dark:from-slate-900" />
            </div>

            {/* Floating Card 1: Appointment Confirmed */}
            <div className="mt-4 flex items-center justify-between gap-4 rounded-2xl border border-white/80 bg-white/90 px-4 py-3 shadow-lg backdrop-blur-md sm:absolute sm:left-2 sm:top-8 sm:mt-0 sm:w-72 dark:border-slate-700 dark:bg-slate-900/90">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                  <Calendar className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Your Appointment
                  </p>
                  <p className="text-sm font-bold text-blue-600 dark:text-blue-400">
                    Today, 10:30 AM
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                <Check className="h-3 w-3" />
                Confirmed
              </span>
            </div>

            {/* Floating Card 2: Specialist Spotlight */}
            <Link
              href={spotlightDoctor ? `/doctors/${spotlightDoctor._id}` : "/doctors"}
              className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-white/80 bg-white/90 px-4 py-3 shadow-lg backdrop-blur-md transition hover:scale-[1.01] sm:absolute sm:left-8 sm:top-32 sm:mt-0 sm:w-72 dark:border-slate-700 dark:bg-slate-900/90"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
                  {spotlightDoctor ? spotlightDoctor.name.charAt(0).toUpperCase() : "A"}
                </span>
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {spotlightDoctor?.name || "Dr. Ahmed Hasan"}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {spotlightDoctor?.department || "Cardiologist"}
                  </p>
                  <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-amber-600">
                    <Star className="h-3 w-3 fill-current" />
                    {spotlightDoctor?.averageRating
                      ? spotlightDoctor.averageRating.toFixed(1)
                      : "4.9"}{" "}
                    <span className="font-normal text-slate-400">
                      ({spotlightDoctor?.totalReviews || "2.5k"} reviews)
                    </span>
                  </p>
                </div>
              </div>
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300">
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>

            {/* Floating Card 3: Secure & Trusted Platform */}
            <div className="mt-3 inline-flex items-center gap-2.5 rounded-2xl border border-white/80 bg-white/90 px-4 py-3 shadow-lg backdrop-blur-md sm:absolute sm:bottom-6 sm:right-2 sm:mt-0 dark:border-slate-700 dark:bg-slate-900/90">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <span className="text-xs font-bold leading-tight text-slate-800 dark:text-slate-100">
                Secure &amp; <br /> Trusted Platform
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Browse by Department */}
      <section
        id="departments"
        className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
              Browse by Department
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Select a medical specialty to explore verified doctors and available slots.
            </p>
          </div>
          <Link
            href="/doctors"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline"
          >
            View all specialists <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {loading ? (
            Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
              />
            ))
          ) : departments.length > 0 ? (
            departments.map((dept) => (
              <Link
                key={dept._id}
                href={`/doctors?department=${encodeURIComponent(dept.name)}`}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-500 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                    <Stethoscope className="h-5 w-5" />
                  </span>
                  <h3 className="text-lg font-semibold text-slate-900 group-hover:text-blue-600 dark:text-white">
                    {dept.name}
                  </h3>
                </div>
                <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
                  {dept.description}
                </p>
              </Link>
            ))
          ) : (
            <div className="col-span-full rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">
              Start the backend server to load live medical departments from MongoDB.
            </div>
          )}
        </div>
      </section>

      {/* Featured Medical Specialists */}
      <section className="bg-white py-16 dark:bg-slate-900/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
                Featured Medical Specialists
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                Top-rated verified doctors and clinics ready for consultation.
              </p>
            </div>
            <Link
              href="/doctors"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline"
            >
              Explore catalog <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredDoctors.length > 0 ? (
              featuredDoctors.map((doc) => (
                <div
                  key={doc._id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                            {doc.name}
                          </h3>
                          {doc.isVerified && (
                            <CheckCircle2 className="h-4 w-4 text-blue-600" />
                          )}
                        </div>
                        <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
                          {doc.department || "General Medicine"}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                        <Star className="h-3.5 w-3.5 fill-current" />
                        {doc.averageRating ? doc.averageRating.toFixed(1) : "New"}
                      </span>
                    </div>
                    <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                      {doc.clinicAffiliation || "Independent Specialist"} •{" "}
                      {doc.location || "Telehealth"}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-800">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      ${doc.consultationFee ?? 0}{" "}
                      <span className="text-xs font-normal text-slate-500">/ visit</span>
                    </span>
                    <Link
                      href={`/doctors/${doc._id}`}
                      className="rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                    >
                      Book Slot
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">
                No verified specialists are currently published. Register as a
                Doctor/Clinic and approve via the Admin Dashboard to appear here.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            How MediConnect Works
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Four simple steps from symptom check to specialist consultation.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-bold text-slate-400">{item.step}</span>
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Trust & AI Banner */}
      <section className="mx-auto mb-16 w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-[#13233b] p-8 text-white sm:flex-row sm:items-center sm:p-12 dark:bg-blue-950/60 dark:ring-1 dark:ring-blue-800">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 text-sky-400">
              <ShieldCheck className="h-5 w-5" />
              <span className="text-xs font-semibold uppercase tracking-wider">
                Verified Care &amp; AI Triage
              </span>
            </div>
            <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
              Not sure which specialist to book?
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Describe your symptoms to the MediConnect AI Health Assistant to get
              instant department guidance before booking your slot.
            </p>
          </div>
          <Link
            href="/ai-assistant"
            className="shrink-0 rounded-full bg-[#0b75f0] px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
          >
            Try AI Health Assistant
          </Link>
        </div>
      </section>
    </main>
  );
}
