"use client";

import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  CreditCard,
  Quote,
  Search,
  Sparkles,
  Star,
  Video,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CobaltField } from "@/components/CobaltField";
import { DepartmentAnimatedIcon } from "@/components/DepartmentAnimatedIcon";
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
    tag: "DISCOVER",
    title: "Find a Specialist",
    description:
      "Search verified doctors and clinics by medical department, city, or consultation fee.",
    icon: Search,
  },
  {
    step: "02",
    tag: "SCHEDULE",
    title: "Pick an Available Slot",
    description:
      "Inspect real-time consultation schedules and choose In-Person or Online video care.",
    icon: Calendar,
  },
  {
    step: "03",
    tag: "CHECKOUT",
    title: "Instant Secure Payment",
    description:
      "Confirm your guaranteed appointment slot with encrypted online payment verification.",
    icon: CreditCard,
  },
  {
    step: "04",
    tag: "CARE",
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
  const [hoveredDept, setHoveredDept] = useState<string | null>(null);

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

      {/* Browse by Department — Bento Stage Pattern */}
      <section
        id="departments"
        className="mx-auto w-full max-w-[1160px] px-4 pb-16 pt-28 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#939390]">
              MEDICAL SPECIALTIES
            </span>
            <h2 className="mt-2 text-3xl font-normal tracking-[-0.04em] text-[#0D0D0D] sm:text-[42px] sm:leading-[1.08] dark:text-white">
              Specialist care,{" "}
              <span className="text-[#8D8E88]">across every department</span>
            </h2>
          </div>
          <Link
            href="/doctors"
            className="mc-mini-pill inline-flex items-center gap-1.5 self-start transition hover:border-[#1256D8] hover:text-[#1256D8] sm:self-auto"
          >
            View all specialists <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mc-bento-shell mt-8">
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {loading ? (
              Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="mc-bento-card h-40 animate-pulse p-6"
                />
              ))
            ) : departments.length > 0 ? (
              departments.map((dept) => {
                const isHovered = hoveredDept === dept._id;
                return (
                  <Link
                    key={dept._id}
                    href={`/doctors?department=${encodeURIComponent(dept.name)}`}
                    onMouseEnter={() => setHoveredDept(dept._id)}
                    onMouseLeave={() => setHoveredDept(null)}
                    className={`mc-bento-card group relative isolate flex flex-col justify-between overflow-hidden p-6 transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_44px_-18px_rgba(18,86,216,0.55)] ${
                      isHovered ? "!border-[#1256D8] !bg-[#1256D8]" : ""
                    }`}
                  >
                    {isHovered && <CobaltField className="mc-hero-field" />}
                    <div className="relative z-10">
                      <div className="flex items-center justify-between">
                        <span
                          className={`flex h-10 w-10 items-center justify-center rounded-xl transition ${
                            isHovered
                              ? "border border-white/25 bg-white/15 text-white backdrop-blur-md"
                              : "bg-[#1256D8]/10 text-[#1256D8] dark:bg-blue-950 dark:text-blue-400"
                          }`}
                        >
                          <DepartmentAnimatedIcon
                            department={dept.name}
                            className="h-5 w-5"
                          />
                        </span>
                        <span
                          className={`mc-mini-pill transition ${
                            isHovered
                              ? "!border-white/30 !bg-white/20 !text-white backdrop-blur-md"
                              : "opacity-85"
                          }`}
                        >
                          Explore →
                        </span>
                      </div>
                      <h3
                        className={`mt-5 text-[18px] font-medium tracking-[-0.02em] transition ${
                          isHovered ? "text-white" : "text-[#0D0D0D] dark:text-white"
                        }`}
                      >
                        {dept.name}
                      </h3>
                      <p
                        className={`mt-1.5 text-[13px] leading-relaxed transition ${
                          isHovered
                            ? "text-white/85"
                            : "text-[#61625E] dark:text-slate-400"
                        }`}
                      >
                        {dept.description}
                      </p>
                    </div>
                  </Link>
                );
              })
            ) : (
              <div className="mc-bento-card col-span-full p-10 text-center text-sm text-[#61625E]">
                Start the backend server to load live medical departments from MongoDB.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Featured Medical Specialists — Bento Desk Grid */}
      <section className="mx-auto w-full max-w-[1160px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#939390]">
              VERIFIED DOCTORS &amp; CLINICS
            </span>
            <h2 className="mt-2 text-3xl font-normal tracking-[-0.04em] text-[#0D0D0D] sm:text-[42px] sm:leading-[1.08] dark:text-white">
              Trusted specialists,{" "}
              <span className="text-[#8D8E88]">ready for consultation</span>
            </h2>
          </div>
          <Link
            href="/doctors"
            className="mc-mini-pill inline-flex items-center gap-1.5 self-start transition hover:border-[#1256D8] hover:text-[#1256D8] sm:self-auto"
          >
            Explore catalog <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mc-bento-shell mt-8">
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {featuredDoctors.length > 0 ? (
              featuredDoctors.map((doc) => (
                <div
                  key={doc._id}
                  className="mc-bento-card flex flex-col justify-between p-6 transition hover:border-[#1256D8]/40"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1256D8] text-sm font-semibold text-white">
                          {doc.name.charAt(0).toUpperCase()}
                        </span>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h3 className="text-[16px] font-medium tracking-tight text-[#0D0D0D] dark:text-white">
                              {doc.name}
                            </h3>
                            {doc.isVerified && (
                              <CheckCircle2 className="h-4 w-4 text-[#1256D8]" />
                            )}
                          </div>
                          <p className="text-xs font-medium text-[#1256D8] dark:text-blue-400">
                            {doc.department || "General Medicine"}
                          </p>
                        </div>
                      </div>
                      <span className="mc-mini-pill inline-flex items-center gap-1">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        {doc.averageRating ? doc.averageRating.toFixed(1) : "New"}
                      </span>
                    </div>

                    <p className="mt-4 text-xs text-[#61625E] dark:text-slate-400">
                      {doc.clinicAffiliation || "Independent Specialist"} ·{" "}
                      {doc.location || "Telehealth"}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[#EFEFEB] pt-4 dark:border-slate-800">
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#939390]">
                        Fee
                      </span>
                      <p className="text-base font-semibold text-[#0D0D0D] dark:text-white">
                        ${doc.consultationFee ?? 0}
                      </p>
                    </div>
                    <Link
                      href={`/doctors/${doc._id}`}
                      className="rounded-full bg-[#0D0D0D] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#1256D8] dark:bg-white dark:text-[#0D0D0D]"
                    >
                      Book Slot →
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <div className="mc-bento-card col-span-full p-10 text-center">
                <p className="text-sm font-medium text-[#0D0D0D] dark:text-white">
                  No verified specialists published yet
                </p>
                <p className="mt-1 text-xs text-[#61625E]">
                  Register as a Doctor/Clinic and approve via Admin Dashboard, or browse
                  open slots directly.
                </p>
                <div className="mt-4 flex justify-center gap-2">
                  <Link
                    href="/register"
                    className="rounded-full bg-[#0D0D0D] px-4 py-2 text-xs font-medium text-white"
                  >
                    Register Specialist
                  </Link>
                  <Link href="/doctors" className="mc-mini-pill">
                    Open Catalog
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* How MediConnect Works — Workflow Node Cards */}
      <section
        id="how-it-works"
        className="mx-auto w-full max-w-[1160px] px-4 py-12 sm:px-6 lg:px-8"
      >
        <div>
          <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#939390]">
            SEAMLESS WORKFLOW
          </span>
          <h2 className="mt-2 text-3xl font-normal tracking-[-0.04em] text-[#0D0D0D] sm:text-[42px] sm:leading-[1.08] dark:text-white">
            From symptom to care,{" "}
            <span className="text-[#8D8E88]">in four clear steps</span>
          </h2>
        </div>

        <div className="mc-bento-shell mt-8">
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="mc-bento-card flex flex-col justify-between p-5"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-semibold tracking-wider text-[#939390]">
                        STEP {item.step} · {item.tag}
                      </span>
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1256D8]/10 text-[#1256D8] dark:bg-blue-950 dark:text-blue-400">
                        <Icon className="h-4 w-4" />
                      </span>
                    </div>
                    <h3 className="mt-5 text-[16px] font-medium tracking-tight text-[#0D0D0D] dark:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-[13px] leading-relaxed text-[#61625E] dark:text-slate-400">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Cobalt Light-Field Trust Metrics, Testimonials & AI Triage Banner */}
      <section
        id="testimonials"
        className="mx-auto my-12 w-full max-w-[1160px] px-4 sm:px-6 lg:px-8"
      >
        <div className="relative isolate overflow-hidden rounded-[36px] bg-[#1256D8] p-8 text-white shadow-[0_30px_70px_-30px_rgba(8,44,111,0.45)] sm:p-12">
          <CobaltField className="mc-hero-field" />

          <div className="relative z-10 grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1 font-mono text-[10.5px] uppercase tracking-wider text-white backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5" />
                TRUST &amp; AI TRIAGE
              </span>
              <h2 className="mt-4 text-3xl font-normal tracking-[-0.04em] text-white sm:text-4xl sm:leading-[1.1]">
                Built for trusted care,{" "}
                <span className="text-white/60">backed by real patients</span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/85">
                Describe your symptoms to MediConnect AI to find the right department,
                then lock in a collision-free slot in seconds.
              </p>

              <div className="mt-6 grid grid-cols-2 gap-3">
                {TRUST_METRICS.map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-2xl border border-white/20 bg-white/15 p-4 backdrop-blur-md"
                  >
                    <p className="text-2xl font-semibold tracking-tight text-white">
                      {metric.value}
                    </p>
                    <p className="mt-0.5 text-[11px] text-white/80">
                      {metric.label}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/ai-assistant" className="mc-pill mc-white">
                  Try AI Health Assistant
                </Link>
                <Link href="/doctors" className="mc-pill mc-glass">
                  Browse Specialists
                </Link>
              </div>
            </div>

            {/* Floating White Stage Testimonial Card */}
            <div className="lg:col-span-7">
              <div className="rounded-[24px] bg-white p-8 text-[#0D0D0D] shadow-[0_30px_70px_-30px_rgba(8,44,111,0.5)] sm:p-10">
                <div className="flex items-center justify-between">
                  <Quote className="h-7 w-7 text-[#1256D8]" />
                  <span className="mc-mini-pill">
                    {testimonialIndex + 1} / {TESTIMONIALS.length}
                  </span>
                </div>
                <p className="mt-6 text-lg font-normal leading-relaxed tracking-[-0.01em] text-[#161715] sm:text-xl">
                  &ldquo;{currentTestimonial.quote}&rdquo;
                </p>

                <div className="mt-8 flex items-center justify-between border-t border-[#EFEFEB] pt-5">
                  <div>
                    <p className="text-sm font-semibold text-[#0D0D0D]">
                      {currentTestimonial.name}
                    </p>
                    <p className="text-xs text-[#61625E]">
                      {currentTestimonial.role}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label="Previous testimonial"
                      onClick={() =>
                        setTestimonialIndex(
                          (prev) =>
                            (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length
                        )
                      }
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E6E6E3] bg-[#F7F7F5] text-[#0D0D0D] transition hover:border-[#1256D8] hover:text-[#1256D8]"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next testimonial"
                      onClick={() =>
                        setTestimonialIndex((prev) => (prev + 1) % TESTIMONIALS.length)
                      }
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E6E6E3] bg-[#F7F7F5] text-[#0D0D0D] transition hover:border-[#1256D8] hover:text-[#1256D8]"
                    >
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
