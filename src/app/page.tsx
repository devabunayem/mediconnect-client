"use client";

import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  CreditCard,
  HeartPulse,
  MapPin,
  Search,
  ShieldCheck,
  Star,
  Stethoscope,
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

  return (
    <main className="flex flex-1 flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-teal-900 via-teal-800 to-slate-900 px-4 py-20 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-teal-500/20 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-teal-200 ring-1 ring-teal-400/30">
            <HeartPulse className="h-4 w-4" />
            Next-Gen Telehealth &amp; Specialist Care
          </span>
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
            Verified Medical Specialists,{" "}
            <span className="text-teal-300">Booked in Minutes</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base text-slate-200 sm:text-lg">
            MediConnect connects patients with verified doctors, clinics, and AI-guided
            health triage for seamless virtual and in-person consultations.
          </p>

          <form
            onSubmit={handleHeroSearch}
            className="mx-auto mt-10 flex max-w-3xl flex-col gap-3 rounded-2xl bg-white p-3 text-slate-900 shadow-xl sm:flex-row dark:bg-slate-900 dark:text-white"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search specialist, department, or condition..."
                className="w-full rounded-xl bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-teal-500 dark:bg-slate-800"
              />
            </div>
            <div className="relative sm:w-52">
              <MapPin className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={locationQuery}
                onChange={(e) => setLocationQuery(e.target.value)}
                placeholder="City or location"
                className="w-full rounded-xl bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-teal-500 dark:bg-slate-800"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-teal-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-teal-700"
            >
              Find Specialists
            </button>
          </form>
        </div>
      </section>

      {/* Browse by Department */}
      <section id="departments" className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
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
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-600 hover:underline"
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
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-teal-500 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400">
                    <Stethoscope className="h-5 w-5" />
                  </span>
                  <h3 className="text-lg font-semibold text-slate-900 group-hover:text-teal-600 dark:text-white">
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
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-600 hover:underline"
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
                            <CheckCircle2 className="h-4 w-4 text-teal-600" />
                          )}
                        </div>
                        <p className="text-sm font-medium text-teal-600 dark:text-teal-400">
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
                      className="rounded-lg bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-teal-700"
                    >
                      Book Slot
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">
                No verified specialists are currently published. Register as a Doctor/Clinic
                and approve via the Admin Dashboard to appear here.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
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
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400">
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
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-slate-900 p-8 text-white sm:flex-row sm:items-center sm:p-12 dark:bg-teal-950/60 dark:ring-1 dark:ring-teal-800">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 text-teal-400">
              <ShieldCheck className="h-5 w-5" />
              <span className="text-xs font-semibold uppercase tracking-wider">
                Verified Care &amp; AI Triage
              </span>
            </div>
            <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
              Not sure which specialist to book?
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Describe your symptoms to the MediConnect AI Health Assistant to get instant
              department guidance before booking your slot.
            </p>
          </div>
          <Link
            href="/ai-assistant"
            className="shrink-0 rounded-xl bg-teal-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-teal-400"
          >
            Try AI Health Assistant
          </Link>
        </div>
      </section>
    </main>
  );
}
