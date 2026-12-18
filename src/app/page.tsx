"use client";

import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  CreditCard,
  Quote,
  Search,
  ShieldCheck,
  Sparkles,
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

const TRUST_METRICS = [
  { value: "10,000+", label: "Consultations Completed" },
  { value: "98.4%", label: "Patient Satisfaction" },
  { value: "500+", label: "Verified Specialists" },
  { value: "24/7", label: "AI Triage Availability" },
];

const TESTIMONIALS = [
  {
    quote:
      "The AI Health Assistant pointed me straight to Cardiology, and I booked a verified specialist slot in under two minutes with zero hassle.",
    name: "Nusrat Jahan",
    role: "Patient · Dhaka",
  },
  {
    quote:
      "Managing daily consultation slots and patient queues is effortless. The collision guard completely eliminated double-booking headaches.",
    name: "Dr. Ahmed Hasan",
    role: "Senior Cardiologist · MediConnect Operator",
  },
  {
    quote:
      "Transparent fees, instant digital prescriptions, and clean appointment tracking—MediConnect feels like modern healthcare done right.",
    name: "Tariqul Islam",
    role: "Patient · Chattogram",
  },
];

export default function HomePage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [featuredDoctors, setFeaturedDoctors] = useState<AuthUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [testimonialIndex, setTestimonialIndex] = useState(0);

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

  const currentTestimonial = TESTIMONIALS[testimonialIndex];

  return (
    <main className="flex flex-1 flex-col bg-[#FFFFFF] dark:bg-[#0B0D12]">
      <div className="hero-and-product-preview-root">
        <HeroAndProductPreview />
      </div>

      {/* Browse by Department */}
      <section
        id="departments"
        className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[#1256D8] dark:text-blue-400">
              SPECIALTIES
            </span>
            <h2 className="mt-2 text-3xl font-medium tracking-tight text-[#0D0D0D] sm:text-4xl dark:text-white">
              Browse by Department
            </h2>
            <p className="mt-2 text-sm text-[#61625E] dark:text-slate-400">
              Select a medical specialty to explore verified doctors and available slots.
            </p>
          </div>
          <Link
            href="/doctors"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E6E6E3] bg-[#F7F7F5] px-4 py-2 text-xs font-medium text-[#0D0D0D] transition hover:border-[#1256D8] hover:text-[#1256D8] dark:border-slate-800 dark:bg-slate-900 dark:text-white"
          >
            View all specialists <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {loading ? (
            Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-36 animate-pulse rounded-[20px] border border-[#E6E6E3] bg-[#F7F7F5] p-6 dark:border-slate-800 dark:bg-slate-900"
              />
            ))
          ) : departments.length > 0 ? (
            departments.map((dept) => (
              <Link
                key={dept._id}
                href={`/doctors?department=${encodeURIComponent(dept.name)}`}
                className="group flex flex-col justify-between rounded-[20px] border border-[#E6E6E3] bg-[#F7F7F5]/60 p-6 transition hover:-translate-y-0.5 hover:border-[#1256D8]/40 hover:bg-[#FFFFFF] hover:shadow-[0_12px_32px_rgba(18,86,216,0.08)] dark:border-slate-800 dark:bg-slate-900/70 dark:hover:bg-slate-900"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1256D8]/10 text-[#1256D8] dark:bg-blue-950 dark:text-blue-400">
                      <Stethoscope className="h-5 w-5" />
                    </span>
                    <h3 className="text-lg font-medium tracking-tight text-[#0D0D0D] group-hover:text-[#1256D8] dark:text-white">
                      {dept.name}
                    </h3>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#61625E] opacity-0 transition group-hover:translate-x-0.5 group-hover:text-[#1256D8] group-hover:opacity-100" />
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#61625E] dark:text-slate-400">
                  {dept.description}
                </p>
              </Link>
            ))
          ) : (
            <div className="col-span-full rounded-[20px] border border-dashed border-[#E6E6E3] p-8 text-center text-sm text-[#61625E] dark:border-slate-800">
              Start the backend server to load live medical departments from MongoDB.
            </div>
          )}
        </div>
      </section>

      {/* Featured Medical Specialists */}
      <section className="border-y border-[#E6E6E3] bg-[#F7F7F5] py-20 dark:border-slate-800 dark:bg-slate-900/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[#1256D8] dark:text-blue-400">
                VERIFIED DOCTORS
              </span>
              <h2 className="mt-2 text-3xl font-medium tracking-tight text-[#0D0D0D] sm:text-4xl dark:text-white">
                Featured Medical Specialists
              </h2>
              <p className="mt-2 text-sm text-[#61625E] dark:text-slate-400">
                Top-rated verified doctors and clinics ready for consultation.
              </p>
            </div>
            <Link
              href="/doctors"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E6E6E3] bg-[#FFFFFF] px-4 py-2 text-xs font-medium text-[#0D0D0D] transition hover:border-[#1256D8] hover:text-[#1256D8] dark:border-slate-800 dark:bg-slate-900 dark:text-white"
            >
              Explore catalog <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredDoctors.length > 0 ? (
              featuredDoctors.map((doc) => (
                <div
                  key={doc._id}
                  className="flex flex-col justify-between rounded-[20px] border border-[#E6E6E3] bg-[#FFFFFF] p-6 shadow-xs transition hover:-translate-y-0.5 hover:shadow-[0_12px_32px_rgba(18,86,216,0.08)] dark:border-slate-800 dark:bg-slate-900"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-lg font-medium tracking-tight text-[#0D0D0D] dark:text-white">
                            {doc.name}
                          </h3>
                          {doc.isVerified && (
                            <CheckCircle2 className="h-4 w-4 text-[#1256D8]" />
                          )}
                        </div>
                        <span className="mt-1 inline-block rounded-full bg-[#1256D8]/10 px-2.5 py-0.5 text-xs font-medium text-[#1256D8] dark:bg-blue-950 dark:text-blue-300">
                          {doc.department || "General Medicine"}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#E6E6E3] bg-[#F7F7F5] px-2.5 py-1 text-xs font-medium text-[#0D0D0D] dark:border-slate-700 dark:bg-slate-800 dark:text-white">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {doc.averageRating ? doc.averageRating.toFixed(1) : "New"}
                      </span>
                    </div>
                    <p className="mt-4 text-xs text-[#61625E] dark:text-slate-400">
                      {doc.clinicAffiliation || "Independent Specialist"} •{" "}
                      {doc.location || "Telehealth"}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[#E6E6E3] pt-4 dark:border-slate-800">
                    <span className="text-base font-semibold text-[#0D0D0D] dark:text-white">
                      ${doc.consultationFee ?? 0}{" "}
                      <span className="text-xs font-normal text-[#61625E]">/ visit</span>
                    </span>
                    <Link
                      href={`/doctors/${doc._id}`}
                      className="rounded-full bg-[#0D0D0D] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#1256D8] dark:bg-white dark:text-[#0D0D0D]"
                    >
                      Book Slot
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full rounded-[20px] border border-dashed border-[#E6E6E3] bg-[#FFFFFF] p-10 text-center text-sm text-[#61625E] dark:border-slate-800 dark:bg-slate-900">
                No verified specialists are currently published. Register as a
                Doctor/Clinic and approve via the Admin Dashboard to appear here.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* How MediConnect Works */}
      <section
        id="how-it-works"
        className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8"
      >
        <div className="text-center">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[#1256D8] dark:text-blue-400">
            WORKFLOW
          </span>
          <h2 className="mt-2 text-3xl font-medium tracking-tight text-[#0D0D0D] sm:text-4xl dark:text-white">
            How MediConnect Works
          </h2>
          <p className="mt-2 text-sm text-[#61625E] dark:text-slate-400">
            Four simple steps from symptom check to specialist consultation.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="flex flex-col rounded-[20px] border border-[#E6E6E3] bg-[#F7F7F5]/60 p-6 transition hover:bg-[#FFFFFF] hover:shadow-[0_12px_32px_rgba(18,86,216,0.06)] dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1256D8]/10 text-[#1256D8] dark:bg-blue-950 dark:text-blue-400">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-xs font-semibold text-[#61625E]">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-5 text-base font-semibold tracking-tight text-[#0D0D0D] dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#61625E] dark:text-slate-400">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Trust Metrics & Patient Feedback Slider */}
      <section className="border-y border-[#E6E6E3] bg-[#F7F7F5] py-20 dark:border-slate-800 dark:bg-slate-900/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TRUST_METRICS.map((metric) => (
              <div
                key={metric.label}
                className="rounded-[20px] border border-[#E6E6E3] bg-[#FFFFFF] p-6 text-center dark:border-slate-800 dark:bg-slate-900"
              >
                <p className="text-3xl font-semibold tracking-tight text-[#1256D8] dark:text-blue-400">
                  {metric.value}
                </p>
                <p className="mt-1 text-xs font-medium text-[#61625E] dark:text-slate-400">
                  {metric.label}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 rounded-[24px] border border-[#E6E6E3] bg-[#FFFFFF] p-8 sm:p-10 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
              <div className="max-w-2xl">
                <Quote className="h-7 w-7 text-[#1256D8]/40" />
                <p className="mt-4 text-lg font-medium leading-relaxed text-[#0D0D0D] sm:text-xl dark:text-white">
                  &ldquo;{currentTestimonial.quote}&rdquo;
                </p>
                <div className="mt-5">
                  <p className="text-sm font-semibold text-[#0D0D0D] dark:text-white">
                    {currentTestimonial.name}
                  </p>
                  <p className="text-xs text-[#61625E] dark:text-slate-400">
                    {currentTestimonial.role}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-start md:self-center">
                <button
                  type="button"
                  aria-label="Previous testimonial"
                  onClick={() =>
                    setTestimonialIndex(
                      (prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length
                    )
                  }
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E6E6E3] bg-[#F7F7F5] text-[#0D0D0D] transition hover:border-[#1256D8] hover:text-[#1256D8] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next testimonial"
                  onClick={() =>
                    setTestimonialIndex((prev) => (prev + 1) % TESTIMONIALS.length)
                  }
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E6E6E3] bg-[#F7F7F5] text-[#0D0D0D] transition hover:border-[#1256D8] hover:text-[#1256D8] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* AI Triage CTA Banner */}
      <section className="mx-auto my-20 w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-[28px] bg-[#1256D8] p-8 text-white shadow-[0_24px_60px_-20px_rgba(18,86,216,0.45)] sm:flex-row sm:items-center sm:p-12">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white">
              <Sparkles className="h-3.5 w-3.5" />
              Verified Care &amp; AI Triage
            </div>
            <h2 className="mt-4 text-2xl font-medium tracking-tight sm:text-3xl">
              Not sure which specialist to book?
            </h2>
            <p className="mt-2 text-sm text-white/85">
              Describe your symptoms to the MediConnect AI Health Assistant to get
              instant department guidance before booking your slot.
            </p>
          </div>
          <Link
            href="/ai-assistant"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-medium text-[#0D0D0D] transition hover:bg-[#f1f4fc]"
          >
            <ShieldCheck className="h-4 w-4 text-[#1256D8]" />
            Try AI Health Assistant
          </Link>
        </div>
      </section>
    </main>
  );
}
