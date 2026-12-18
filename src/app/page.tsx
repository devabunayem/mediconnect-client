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
    <main className="flex flex-1 flex-col bg-[#FFFFFF] dark:bg-[#1a1a1a]">
      {/* Flat Minimalist Clinical Hero Section (Zero Gradients) */}
      <section className="relative flex min-h-[calc(100dvh-4rem)] w-full flex-col justify-center overflow-hidden border-b border-[#EBEBEB] bg-[#FFFFFF] dark:border-[#303030] dark:bg-[#1a1a1a]">
        {/* Flat decorative geometric shapes & subtle arc lines */}
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-[#9EA8B1]/20" />
        <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-[#EBEBEB] dark:bg-[#262626]" />
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full opacity-40 dark:opacity-15"
          viewBox="0 0 1440 700"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M420 -40 C 320 260, 480 540, 760 740"
            stroke="#9EA8B1"
            strokeWidth="1.2"
          />
          <path
            d="M-40 520 C 140 580, 260 660, 340 740"
            stroke="#9EA8B1"
            strokeWidth="1.5"
          />
        </svg>

        <div className="relative mx-auto grid w-full max-w-[1280px] items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:py-12 lg:px-8">
          {/* Left Column */}
          <div className="z-10 lg:col-span-6">
            <div className="inline-flex items-center gap-3">
              <img
                src="/images/mediconnect-icon.png"
                alt="MediConnect Icon"
                className="h-11 w-11 object-contain"
              />
              <div>
                <p className="text-lg font-extrabold tracking-wide text-[#303030] dark:text-[#FFFFFF]">
                  MEDI<span className="text-[#9EA8B1]">CONNECT</span>
                </p>
                <p className="text-xs font-medium text-[#9EA8B1]">
                  Better Care, Better Connect.
                </p>
              </div>
            </div>

            <h1 className="mt-6 text-4xl font-extrabold leading-[1.12] tracking-tight text-[#303030] sm:text-5xl lg:text-[54px] dark:text-[#FFFFFF]">
              Healthcare, <br />
              <span className="text-[#9EA8B1]">Connected</span> to You.
            </h1>

            <p className="mt-4 max-w-lg text-base text-[#303030]/75 sm:text-lg dark:text-[#EBEBEB]/80">
              Find trusted doctors, explore clinics and book your care with ease.
            </p>

            {/* Primary & Secondary Pill CTAs */}
            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <Link
                href="/doctors"
                className="inline-flex items-center gap-2 rounded-full bg-[#303030] px-7 py-3.5 text-sm font-semibold text-[#FFFFFF] transition hover:bg-[#303030]/90 dark:bg-[#FFFFFF] dark:text-[#303030]"
              >
                Find a Doctor
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/doctors?location="
                className="inline-flex items-center rounded-full border border-[#9EA8B1] bg-[#FFFFFF] px-7 py-3.5 text-sm font-semibold text-[#303030] transition hover:bg-[#EBEBEB] dark:border-[#9EA8B1]/50 dark:bg-[#262626] dark:text-[#FFFFFF]"
              >
                Explore Clinics
              </Link>
            </div>

            {/* Compact Quick Search Bar */}
            <form
              onSubmit={handleHeroSearch}
              className="mt-6 flex max-w-xl flex-col gap-2 rounded-2xl border border-[#EBEBEB] bg-[#FFFFFF] p-2 shadow-sm sm:flex-row dark:border-[#303030] dark:bg-[#262626]"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#9EA8B1]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Specialty, doctor, or symptom..."
                  className="w-full rounded-xl bg-[#EBEBEB]/70 py-2.5 pl-9 pr-3 text-sm text-[#303030] placeholder-[#9EA8B1] outline-none focus:ring-2 focus:ring-[#9EA8B1] dark:bg-[#1a1a1a] dark:text-[#FFFFFF]"
                />
              </div>
              <div className="relative sm:w-40">
                <MapPin className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#9EA8B1]" />
                <input
                  type="text"
                  value={locationQuery}
                  onChange={(e) => setLocationQuery(e.target.value)}
                  placeholder="City"
                  className="w-full rounded-xl bg-[#EBEBEB]/70 py-2.5 pl-9 pr-3 text-sm text-[#303030] placeholder-[#9EA8B1] outline-none focus:ring-2 focus:ring-[#9EA8B1] dark:bg-[#1a1a1a] dark:text-[#FFFFFF]"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-[#303030] px-5 py-2.5 text-sm font-semibold text-[#FFFFFF] transition hover:bg-[#303030]/90 dark:bg-[#9EA8B1] dark:text-[#303030]"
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
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#EBEBEB] bg-[#EBEBEB]/50 text-[#303030] dark:border-[#303030] dark:bg-[#262626] dark:text-[#9EA8B1]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-base font-extrabold text-[#303030] dark:text-[#FFFFFF]">
                        {metric.value}
                      </p>
                      <p className="text-xs text-[#9EA8B1]">{metric.label}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Flat Framed Consultation Photo + 3 Floating Cards */}
          <div className="relative lg:col-span-6">
            <div className="relative mx-auto max-w-2xl overflow-hidden rounded-3xl border border-[#EBEBEB] bg-[#EBEBEB] dark:border-[#303030] dark:bg-[#262626]">
              <img
                src="/images/hero-doctor.jpg"
                alt="Doctor consulting with patient at MediConnect"
                className="h-[380px] w-full object-cover object-center sm:h-[460px]"
              />
            </div>

            {/* Floating Card 1: Appointment Confirmed */}
            <div className="mt-4 flex items-center justify-between gap-4 rounded-2xl border border-[#EBEBEB] bg-[#FFFFFF] px-4 py-3 shadow-md sm:absolute sm:left-2 sm:top-8 sm:mt-0 sm:w-72 dark:border-[#303030] dark:bg-[#262626]">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EBEBEB] text-[#303030] dark:bg-[#303030] dark:text-[#FFFFFF]">
                  <Calendar className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-medium text-[#9EA8B1]">Your Appointment</p>
                  <p className="text-sm font-bold text-[#303030] dark:text-[#FFFFFF]">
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
              className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-[#EBEBEB] bg-[#FFFFFF] px-4 py-3 shadow-md transition hover:border-[#9EA8B1] sm:absolute sm:left-8 sm:top-32 sm:mt-0 sm:w-72 dark:border-[#303030] dark:bg-[#262626]"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#303030] text-sm font-bold text-[#FFFFFF] dark:bg-[#9EA8B1] dark:text-[#303030]">
                  {spotlightDoctor ? spotlightDoctor.name.charAt(0).toUpperCase() : "A"}
                </span>
                <div>
                  <p className="text-sm font-bold text-[#303030] dark:text-[#FFFFFF]">
                    {spotlightDoctor?.name || "Dr. Ahmed Hasan"}
                  </p>
                  <p className="text-xs text-[#9EA8B1]">
                    {spotlightDoctor?.department || "Cardiologist"}
                  </p>
                  <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-[#303030] dark:text-[#EBEBEB]">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    {spotlightDoctor?.averageRating
                      ? spotlightDoctor.averageRating.toFixed(1)
                      : "4.9"}{" "}
                    <span className="font-normal text-[#9EA8B1]">
                      ({spotlightDoctor?.totalReviews || "2.5k"} reviews)
                    </span>
                  </p>
                </div>
              </div>
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#EBEBEB] text-[#303030] dark:border-[#303030] dark:text-[#FFFFFF]">
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>

            {/* Floating Card 3: Secure & Trusted Platform */}
            <div className="mt-3 inline-flex items-center gap-2.5 rounded-2xl border border-[#EBEBEB] bg-[#FFFFFF] px-4 py-3 shadow-md sm:absolute sm:bottom-6 sm:right-2 sm:mt-0 dark:border-[#303030] dark:bg-[#262626]">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EBEBEB] text-[#303030] dark:bg-[#303030] dark:text-[#9EA8B1]">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <span className="text-xs font-bold leading-tight text-[#303030] dark:text-[#FFFFFF]">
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
            <h2 className="text-2xl font-bold text-[#303030] sm:text-3xl dark:text-[#FFFFFF]">
              Browse by Department
            </h2>
            <p className="mt-2 text-sm text-[#9EA8B1]">
              Select a medical specialty to explore verified doctors and available slots.
            </p>
          </div>
          <Link
            href="/doctors"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#303030] hover:underline dark:text-[#FFFFFF]"
          >
            View all specialists <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {loading ? (
            Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-36 animate-pulse rounded-2xl border border-[#EBEBEB] bg-[#EBEBEB]/40 p-6 dark:border-[#303030] dark:bg-[#262626]"
              />
            ))
          ) : departments.length > 0 ? (
            departments.map((dept) => (
              <Link
                key={dept._id}
                href={`/doctors?department=${encodeURIComponent(dept.name)}`}
                className="group flex flex-col justify-between rounded-2xl border border-[#EBEBEB] bg-[#FFFFFF] p-6 transition hover:border-[#9EA8B1] dark:border-[#303030] dark:bg-[#262626]"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EBEBEB] text-[#303030] dark:bg-[#303030] dark:text-[#9EA8B1]">
                    <Stethoscope className="h-5 w-5" />
                  </span>
                  <h3 className="text-lg font-semibold text-[#303030] dark:text-[#FFFFFF]">
                    {dept.name}
                  </h3>
                </div>
                <p className="mt-3 text-sm text-[#303030]/75 dark:text-[#9EA8B1]">
                  {dept.description}
                </p>
              </Link>
            ))
          ) : (
            <div className="col-span-full rounded-2xl border border-dashed border-[#9EA8B1] p-8 text-center text-sm text-[#9EA8B1]">
              Start the backend server to load live medical departments from MongoDB.
            </div>
          )}
        </div>
      </section>

      {/* Featured Medical Specialists */}
      <section className="bg-[#EBEBEB]/45 py-16 dark:bg-[#262626]/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold text-[#303030] sm:text-3xl dark:text-[#FFFFFF]">
                Featured Medical Specialists
              </h2>
              <p className="mt-2 text-sm text-[#9EA8B1]">
                Top-rated verified doctors and clinics ready for consultation.
              </p>
            </div>
            <Link
              href="/doctors"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#303030] hover:underline dark:text-[#FFFFFF]"
            >
              Explore catalog <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredDoctors.length > 0 ? (
              featuredDoctors.map((doc) => (
                <div
                  key={doc._id}
                  className="flex flex-col justify-between rounded-2xl border border-[#EBEBEB] bg-[#FFFFFF] p-6 dark:border-[#303030] dark:bg-[#1a1a1a]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-lg font-bold text-[#303030] dark:text-[#FFFFFF]">
                            {doc.name}
                          </h3>
                          {doc.isVerified && (
                            <CheckCircle2 className="h-4 w-4 text-[#9EA8B1]" />
                          )}
                        </div>
                        <p className="text-sm font-medium text-[#9EA8B1]">
                          {doc.department || "General Medicine"}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#EBEBEB] px-2.5 py-1 text-xs font-semibold text-[#303030] dark:bg-[#303030] dark:text-[#FFFFFF]">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {doc.averageRating ? doc.averageRating.toFixed(1) : "New"}
                      </span>
                    </div>
                    <p className="mt-3 text-xs text-[#9EA8B1]">
                      {doc.clinicAffiliation || "Independent Specialist"} •{" "}
                      {doc.location || "Telehealth"}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[#EBEBEB] pt-4 dark:border-[#303030]">
                    <span className="text-sm font-bold text-[#303030] dark:text-[#FFFFFF]">
                      ${doc.consultationFee ?? 0}{" "}
                      <span className="text-xs font-normal text-[#9EA8B1]">/ visit</span>
                    </span>
                    <Link
                      href={`/doctors/${doc._id}`}
                      className="rounded-full bg-[#303030] px-4 py-2 text-xs font-semibold text-[#FFFFFF] transition hover:bg-[#303030]/90 dark:bg-[#FFFFFF] dark:text-[#303030]"
                    >
                      Book Slot
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full rounded-2xl border border-dashed border-[#9EA8B1] p-8 text-center text-sm text-[#9EA8B1]">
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
          <h2 className="text-2xl font-bold text-[#303030] sm:text-3xl dark:text-[#FFFFFF]">
            How MediConnect Works
          </h2>
          <p className="mt-2 text-sm text-[#9EA8B1]">
            Four simple steps from symptom check to specialist consultation.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="flex flex-col rounded-2xl border border-[#EBEBEB] bg-[#FFFFFF] p-6 dark:border-[#303030] dark:bg-[#262626]"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EBEBEB] text-[#303030] dark:bg-[#303030] dark:text-[#9EA8B1]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-bold text-[#9EA8B1]">{item.step}</span>
                </div>
                <h3 className="mt-4 text-base font-bold text-[#303030] dark:text-[#FFFFFF]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-[#303030]/75 dark:text-[#9EA8B1]">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Trust & AI Banner */}
      <section className="mx-auto mb-16 w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-[#303030] p-8 text-[#FFFFFF] sm:flex-row sm:items-center sm:p-12 dark:bg-[#262626]">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 text-[#9EA8B1]">
              <ShieldCheck className="h-5 w-5" />
              <span className="text-xs font-semibold uppercase tracking-wider">
                Verified Care &amp; AI Triage
              </span>
            </div>
            <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
              Not sure which specialist to book?
            </h2>
            <p className="mt-2 text-sm text-[#EBEBEB]/80">
              Describe your symptoms to the MediConnect AI Health Assistant to get
              instant department guidance before booking your slot.
            </p>
          </div>
          <Link
            href="/ai-assistant"
            className="shrink-0 rounded-full bg-[#FFFFFF] px-6 py-3 text-sm font-semibold text-[#303030] transition hover:bg-[#EBEBEB]"
          >
            Try AI Health Assistant
          </Link>
        </div>
      </section>
    </main>
  );
}
