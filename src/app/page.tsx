"use client";

import {
  ArrowLeft,
  ArrowRight,
  Quote,
  Sparkles,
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
  {
    ssr: false,
    loading: () => (
      <section className="hero-ssr-placeholder" aria-hidden="true" />
    ),
  }
);

const VerifiedDoctorsCarousel = dynamic(
  () =>
    import("@/components/VerifiedDoctorsCarousel").then((m) => ({
      default: m.VerifiedDoctorsCarousel,
    })),
  {
    loading: () => (
      <section className="mx-auto w-full max-w-[1160px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="mc-skeleton h-8 w-64 rounded-lg" />
        <div className="mt-8 flex gap-4 overflow-hidden pb-2">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="mc-skeleton-cobalt aspect-[4/4.85] w-[256px] shrink-0 rounded-[20px] sm:w-[272px]"
            />
          ))}
        </div>
      </section>
    ),
  }
);

const WorkflowShowcase = dynamic(
  () =>
    import("@/components/WorkflowShowcase").then((m) => ({
      default: m.WorkflowShowcase,
    })),
  {
    loading: () => (
      <section className="mx-auto w-full max-w-[1160px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="mc-skeleton h-8 w-72 rounded-lg" />
        <div className="mc-skeleton-cobalt mt-8 h-[490px] w-full rounded-[24px]" />
      </section>
    ),
  }
);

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
  const [hoveredDeptId, setHoveredDeptId] = useState<string | null>(null);
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const [isTestimonialPaused, setIsTestimonialPaused] = useState(false);

  useEffect(() => {
    if (isTestimonialPaused) return;
    const timer = window.setInterval(() => {
      setTestimonialIndex((prev) => (prev + 1) % TESTIMONIALS.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [isTestimonialPaused, testimonialIndex]);

  useEffect(() => {
    let active = true;
    async function loadHomeData() {
      try {
        const [deptRes, docRes] = await Promise.all([
          apiFetch<{ success: boolean; departments: Department[] }>("/departments"),
          apiFetch<{ success: boolean; doctors: AuthUser[] }>(
            "/doctors?featured=true&limit=8"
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
                  className="mc-bento-card flex flex-col justify-between p-6"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="mc-skeleton h-10 w-10 rounded-xl" />
                      <div className="mc-skeleton h-6 w-20 rounded-full" />
                    </div>
                    <div className="mc-skeleton mt-5 h-5 w-2/5 rounded-md" />
                    <div className="mc-skeleton mt-2.5 h-3.5 w-full rounded" />
                    <div className="mc-skeleton mt-1.5 h-3.5 w-4/5 rounded" />
                  </div>
                </div>
              ))
            ) : departments.length > 0 ? (
              departments.map((dept) => (
                <Link
                  key={dept._id}
                  href={`/doctors?department=${encodeURIComponent(dept.name)}`}
                  onMouseEnter={() => setHoveredDeptId(dept._id)}
                  onMouseLeave={() => setHoveredDeptId((id) => (id === dept._id ? null : id))}
                  className="mc-bento-card group relative isolate flex flex-col justify-between overflow-hidden p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-transparent hover:shadow-[0_20px_44px_-18px_rgba(18,86,216,0.55)]"
                >
                  <div className="mc-dept-reveal" aria-hidden="true">
                    {hoveredDeptId === dept._id && (
                      <CobaltField className="mc-hero-field" />
                    )}
                  </div>
                  <div className="relative z-10">
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-transparent bg-[#1256D8]/10 text-[#1256D8] transition-colors duration-300 group-hover:border-white/25 group-hover:bg-white/15 group-hover:text-white dark:bg-blue-950 dark:text-blue-400">
                        <DepartmentAnimatedIcon
                          department={dept.name}
                          className="h-5 w-5"
                        />
                      </span>
                      <span className="mc-mini-pill opacity-85 transition-colors duration-300 group-hover:!border-white/30 group-hover:!bg-white/20 group-hover:!text-white">
                        Explore →
                      </span>
                    </div>
                    <h3 className="mt-5 text-[18px] font-medium tracking-[-0.02em] text-[#0D0D0D] transition-colors duration-300 group-hover:text-white dark:text-white">
                      {dept.name}
                    </h3>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-[#61625E] transition-colors duration-300 group-hover:text-white/85 dark:text-slate-400">
                      {dept.description}
                    </p>
                  </div>
                </Link>
              ))
            ) : (
              <div className="mc-bento-card col-span-full p-10 text-center text-sm text-[#61625E]">
                Start the backend server to load live medical departments from MongoDB.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Verified Doctors & Clinics Carousel */}
      <VerifiedDoctorsCarousel doctors={featuredDoctors} loading={loading} />

      {/* How MediConnect Works — Interactive Split Showcase */}
      <WorkflowShowcase />

      {/* Cobalt Light-Field Trust Metrics, Testimonials & AI Triage Banner */}
      <section
        id="testimonials"
        className="mc-lazy-section mx-auto my-12 w-full max-w-[1160px] px-4 sm:px-6 lg:px-8"
      >
        <div className="relative isolate overflow-hidden rounded-[26px] bg-[#1256D8] p-5 text-white shadow-[0_30px_70px_-30px_rgba(8,44,111,0.45)] sm:rounded-[36px] sm:p-8 lg:p-12">
          <CobaltField className="mc-hero-field" />

          <div className="relative z-10 grid gap-6 lg:grid-cols-12 lg:items-center lg:gap-8">
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-white backdrop-blur-md sm:text-[10.5px]">
                <Sparkles className="h-3.5 w-3.5" />
                TRUST &amp; AI TRIAGE
              </span>
              <h2 className="mt-4 text-[26px] font-normal leading-[1.12] tracking-[-0.04em] text-white sm:text-4xl sm:leading-[1.1]">
                Built for trusted care,{" "}
                <span className="text-white/60">backed by real patients</span>
              </h2>
              <p className="mt-3 text-[13.5px] leading-relaxed text-white/85 sm:text-sm">
                Describe your symptoms to MediConnect AI to find the right department,
                then lock in a collision-free slot in seconds.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-6 sm:gap-3">
                {TRUST_METRICS.map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-2xl border border-white/20 bg-white/15 p-3.5 backdrop-blur-md sm:p-4"
                  >
                    <p className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
                      {metric.value}
                    </p>
                    <p className="mt-0.5 text-[10.5px] leading-snug text-white/80 sm:text-[11px]">
                      {metric.label}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex flex-col gap-2.5 sm:mt-6 sm:flex-row sm:flex-wrap sm:gap-3">
                <Link
                  href="/ai-assistant"
                  className="mc-pill mc-white justify-center text-center"
                >
                  Try AI Health Assistant
                </Link>
                <Link
                  href="/doctors"
                  className="mc-pill mc-glass justify-center text-center"
                >
                  Browse Specialists
                </Link>
              </div>
            </div>

            {/* Floating White Stage Testimonial Card */}
            <div className="min-w-0 lg:col-span-7">
              <div
                onMouseEnter={() => setIsTestimonialPaused(true)}
                onMouseLeave={() => setIsTestimonialPaused(false)}
                className="rounded-[22px] bg-white p-5 text-[#0D0D0D] shadow-[0_30px_70px_-30px_rgba(8,44,111,0.5)] sm:rounded-[24px] sm:p-8 lg:p-10"
              >
                <div className="flex items-center justify-between">
                  <Quote className="h-6 w-6 text-[#1256D8] sm:h-7 sm:w-7" />
                  <span className="mc-mini-pill">
                    {testimonialIndex + 1} / {TESTIMONIALS.length}
                  </span>
                </div>

                {/* Sliding Quote Track */}
                <div className="mt-5 overflow-hidden sm:mt-6">
                  <div
                    className="flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{ transform: `translateX(-${testimonialIndex * 100}%)` }}
                  >
                    {TESTIMONIALS.map((item, idx) => (
                      <div
                        key={item.name}
                        className={`w-full shrink-0 transition-opacity duration-500 ${
                          idx === testimonialIndex ? "opacity-100" : "opacity-30"
                        }`}
                      >
                        <p className="min-h-[84px] text-[15.5px] font-normal leading-relaxed tracking-[-0.01em] text-[#161715] sm:min-h-[96px] sm:text-xl">
                          &ldquo;{item.quote}&rdquo;
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#EFEFEB] pt-4 sm:mt-8 sm:gap-4 sm:pt-5">
                  <div className="min-w-0 flex-1 overflow-hidden">
                    <div
                      className="flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                      style={{ transform: `translateX(-${testimonialIndex * 100}%)` }}
                    >
                      {TESTIMONIALS.map((item, idx) => (
                        <div
                          key={item.name}
                          className={`w-full shrink-0 transition-opacity duration-500 ${
                            idx === testimonialIndex ? "opacity-100" : "opacity-0"
                          }`}
                        >
                          <p className="truncate text-sm font-semibold text-[#0D0D0D]">
                            {item.name}
                          </p>
                          <p className="truncate text-xs text-[#61625E]">
                            {item.role}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <div className="hidden items-center gap-1.5 sm:flex">
                      {TESTIMONIALS.map((item, idx) => (
                        <button
                          key={item.name}
                          type="button"
                          aria-label={`Go to testimonial ${idx + 1}`}
                          onClick={() => setTestimonialIndex(idx)}
                          className={`h-1.5 rounded-full transition-all duration-300 ${
                            idx === testimonialIndex
                              ? "w-5 bg-[#1256D8]"
                              : "w-1.5 bg-[#D4D5D0] hover:bg-[#1256D8]/50"
                          }`}
                        />
                      ))}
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
        </div>
      </section>
    </main>
  );
}
