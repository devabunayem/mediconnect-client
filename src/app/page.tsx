"use client";

import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  CreditCard,
  Search,
  ShieldCheck,
  Star,
  Stethoscope,
  Video,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import "@/sections/hero-and-product-preview/style.css";
import type { AuthUser, Department } from "@/types/auth";

const HeroAndProductPreview = dynamic(
  () => import("@/sections/hero-and-product-preview/App.jsx"),
  { ssr: false }
);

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

  return (
    <main className="flex flex-1 flex-col bg-[#FFFFFF] dark:bg-[#1a1a1a]">
      <div className="hero-and-product-preview-root">
        <HeroAndProductPreview />
      </div>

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
