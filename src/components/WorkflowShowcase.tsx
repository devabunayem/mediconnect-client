"use client";

import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  CreditCard,
  FileText,
  Mic,
  Search,
  ShieldCheck,
  Star,
  Video,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CobaltField } from "@/components/CobaltField";

const STEPS = [
  {
    step: "01",
    tag: "DISCOVER",
    title: "Find a Specialist",
    description:
      "Search verified doctors and clinics by medical department, city, rating, or consultation fee.",
    icon: Search,
    ctaLabel: "Browse Specialists",
    ctaHref: "/doctors",
  },
  {
    step: "02",
    tag: "SCHEDULE",
    title: "Pick an Available Slot",
    description:
      "Inspect real-time Cal.com-style availability and choose Online Video or In-Person clinic visits.",
    icon: Calendar,
    ctaLabel: "Check Open Slots",
    ctaHref: "/doctors",
  },
  {
    step: "03",
    tag: "CHECKOUT",
    title: "Instant Secure Payment",
    description:
      "Lock your collision-free appointment slot immediately with transparent pricing and encrypted checkout.",
    icon: CreditCard,
    ctaLabel: "Go to Dashboard",
    ctaHref: "/dashboard/patient",
  },
  {
    step: "04",
    tag: "CARE",
    title: "Get Consultation",
    description:
      "Connect in a private telehealth session, receive digital prescriptions, and download visit notes.",
    icon: Video,
    ctaLabel: "Try AI Symptom Check",
    ctaHref: "/ai-assistant",
  },
];

const AUTO_INTERVAL_MS = 5200;

export function WorkflowShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % STEPS.length);
    }, AUTO_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [paused, activeIndex]);

  const current = STEPS[activeIndex];

  return (
    <section
      id="how-it-works"
      className="mx-auto w-full max-w-[1160px] px-4 py-14 sm:px-6 lg:px-8"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#939390]">
            SEAMLESS WORKFLOW
          </span>
          <h2 className="mt-2 text-3xl font-normal tracking-[-0.04em] text-[#0D0D0D] sm:text-[42px] sm:leading-[1.08] dark:text-white">
            From symptom to care,{" "}
            <span className="text-[#8D8E88]">in four clear steps</span>
          </h2>
        </div>

        <span className="mc-mini-pill self-start font-mono text-[11px] sm:self-auto">
          {current.step} / 04
        </span>
      </div>

      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="mc-bento-shell mt-8"
      >
        <div className="grid items-stretch gap-3 lg:grid-cols-12">
          {/* Left: Clean Minimal 4-Step Selector */}
          <div className="flex flex-col justify-between gap-2 lg:col-span-5">
            {STEPS.map((item, idx) => {
              const Icon = item.icon;
              const isActive = idx === activeIndex;

              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`group relative flex flex-1 flex-col justify-center overflow-hidden rounded-[20px] border px-5 py-4 text-left transition-all duration-300 ${
                    isActive
                      ? "border-[#E6E6E3] bg-white shadow-[0_12px_32px_rgba(13,13,13,0.06)] dark:border-slate-700 dark:bg-[#11141B]"
                      : "border-transparent bg-transparent hover:border-[#E6E6E3]/80 hover:bg-white/60 dark:hover:border-slate-800 dark:hover:bg-slate-900/40"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <span
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors duration-300 ${
                        isActive
                          ? "bg-[#1256D8] text-white"
                          : "bg-[#EFEFEB] text-[#61625E] group-hover:bg-[#1256D8]/10 group-hover:text-[#1256D8] dark:bg-slate-800 dark:text-slate-400"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-2.5">
                        <span
                          className={`font-mono text-[11px] font-semibold tracking-wider ${
                            isActive ? "text-[#1256D8]" : "text-[#939390]"
                          }`}
                        >
                          {item.step}
                        </span>
                        <h3
                          className={`text-[16px] font-medium tracking-[-0.02em] transition-colors ${
                            isActive
                              ? "text-[#0D0D0D] dark:text-white"
                              : "text-[#4A4B47] group-hover:text-[#0D0D0D] dark:text-slate-400"
                          }`}
                        >
                          {item.title}
                        </h3>
                      </div>

                      <p
                        className={`mt-1.5 text-[12.5px] leading-relaxed transition-colors ${
                          isActive
                            ? "text-[#61625E] dark:text-slate-300"
                            : "text-[#8D8E88]"
                        }`}
                      >
                        {item.description}
                      </p>
                    </div>
                  </div>

                  {/* Subtle flat auto-progress indicator on active card */}
                  {isActive && (
                    <div className="absolute inset-x-0 bottom-0 h-[2.5px] bg-[#1256D8]/10">
                      <div
                        key={`progress-${activeIndex}-${paused ? "p" : "r"}`}
                        className={`h-full bg-[#1256D8] ${
                          paused ? "w-full opacity-35" : "mc-step-progress"
                        }`}
                      />
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Right: Cobalt Living Preview Stage with Mini UI Mockups */}
          <div className="relative isolate flex min-h-[430px] flex-col justify-between overflow-hidden rounded-[22px] bg-[#1256D8] p-6 sm:p-8 lg:col-span-7">
            <CobaltField className="mc-hero-field" />

            {/* Plain Text Nav-Style Stage Header directly on Cobalt BG */}
            <nav
              aria-label="Workflow preview tabs"
              className="relative z-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-white/15 pb-3.5"
            >
              {STEPS.map((s, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={s.step}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`relative text-[13px] tracking-[-0.01em] transition-colors ${
                      active
                        ? "font-medium text-white"
                        : "font-normal text-white/55 hover:text-white/85"
                    }`}
                  >
                    <span className="mr-1.5 font-mono text-[10.5px] opacity-70">
                      {s.step}
                    </span>
                    {s.tag.charAt(0) + s.tag.slice(1).toLowerCase()}
                    {active && (
                      <span className="absolute inset-x-0 -bottom-[15px] h-[2px] bg-white" />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Floating White Stage Card */}
            <div
              key={activeIndex}
              className="mc-workflow-panel relative z-10 my-6 rounded-[20px] bg-white p-5 text-[#0D0D0D] shadow-[0_24px_60px_-20px_rgba(8,44,111,0.45)] sm:p-6"
            >
              {activeIndex === 0 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2.5 rounded-xl border border-[#E6E6E3] bg-[#FAF9F7] px-3.5 py-2.5">
                    <Search className="h-4 w-4 text-[#1256D8]" />
                    <span className="text-xs font-medium text-[#0D0D0D]">
                      Cardiology · Dhaka · Verified
                    </span>
                    <span className="ml-auto rounded-full bg-[#1256D8] px-2.5 py-0.5 text-[10px] font-medium text-white">
                      2 Matches
                    </span>
                  </div>

                  {[
                    {
                      name: "Dr. Ahmed Hasan",
                      dept: "Cardiology · 14+ yrs",
                      rating: "4.95",
                      img: "/images/doctors/doctor-1.jpg",
                    },
                    {
                      name: "Dr. Nusrat Rahman",
                      dept: "Neurology · 11+ yrs",
                      rating: "4.92",
                      img: "/images/doctors/doctor-2.jpg",
                    },
                  ].map((doc) => (
                    <div
                      key={doc.name}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-[#EFEFEB] p-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-[#1256D8]">
                          <Image
                            src={doc.img}
                            alt={doc.name}
                            fill
                            unoptimized
                            sizes="44px"
                            className="object-cover object-top"
                          />
                        </div>
                        <div>
                          <div className="flex items-center gap-1">
                            <p className="text-sm font-semibold text-[#0D0D0D]">
                              {doc.name}
                            </p>
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#1256D8]" />
                          </div>
                          <p className="text-xs text-[#61625E]">{doc.dept}</p>
                        </div>
                      </div>

                      <span className="inline-flex items-center gap-1 rounded-full border border-[#E6E6E3] bg-white px-2.5 py-1 text-[11px] font-medium text-[#0D0D0D]">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        {doc.rating}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {activeIndex === 1 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-[#0D0D0D]">
                        Select Date &amp; Format
                      </p>
                      <p className="text-xs text-[#61625E]">30-min consultation</p>
                    </div>
                    <div className="inline-flex rounded-full border border-[#E6E6E3] bg-[#FAF9F7] p-0.5 text-[11px] font-medium">
                      <span className="rounded-full bg-[#1256D8] px-3 py-1 text-white">
                        Online
                      </span>
                      <span className="px-3 py-1 text-[#61625E]">In-Person</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { day: "Fri", num: "19", active: true },
                      { day: "Sat", num: "20", active: false },
                      { day: "Sun", num: "21", active: false },
                    ].map((d) => (
                      <div
                        key={d.num}
                        className={`rounded-xl border px-3 py-2 text-center ${
                          d.active
                            ? "border-[#1256D8] bg-[#1256D8] text-white"
                            : "border-[#E6E6E3] bg-[#FAF9F7] text-[#4A4B47]"
                        }`}
                      >
                        <p className="font-mono text-[10px] uppercase opacity-75">
                          {d.day}
                        </p>
                        <p className="text-sm font-semibold">Dec {d.num}</p>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between rounded-xl border border-[#1256D8] bg-[#F3F6FD] px-3.5 py-2.5 text-xs font-semibold text-[#1256D8]">
                      <span>09:30 AM – 10:00 AM</span>
                      <span className="rounded-full bg-[#1256D8] px-2.5 py-0.5 text-[10px] text-white">
                        Selected
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-xl border border-[#EFEFEB] bg-[#F5F5F3] px-3.5 py-2.5 text-xs text-[#939390]">
                      <span className="line-through">11:00 AM – 11:30 AM</span>
                      <span className="font-mono text-[10px] uppercase">
                        Unavailable
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-xl border border-[#DCE5F9] bg-white px-3.5 py-2.5 text-xs font-medium text-[#0D0D0D]">
                      <span>02:00 PM – 02:30 PM</span>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-medium text-emerald-700">
                        Available
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {activeIndex === 2 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-[#0D0D0D]">
                        Reservation Summary
                      </p>
                      <p className="text-xs text-[#61625E]">
                        Dr. Ahmed Hasan · Fri, Dec 19 · 09:30 AM
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Locked
                    </span>
                  </div>

                  <div className="space-y-2 rounded-2xl border border-[#EFEFEB] bg-[#FAF9F7] p-4 text-xs text-[#4A4B47]">
                    <div className="flex items-center justify-between">
                      <span>Consultation Fee</span>
                      <span className="font-semibold text-[#0D0D0D]">$95.00</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Platform Service Fee</span>
                      <span className="font-semibold text-[#0D0D0D]">$0.00</span>
                    </div>
                    <div className="flex items-center justify-between border-t border-[#E6E6E3] pt-2 text-sm font-semibold text-[#0D0D0D]">
                      <span>Total Payable</span>
                      <span>$95.00</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-xl bg-[#0D0D0D] px-4 py-3 text-xs font-medium text-white">
                    <span className="inline-flex items-center gap-2">
                      <CreditCard className="h-4 w-4 text-white/80" />
                      Encrypted Online Payment Verified
                    </span>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-[#0D0D0D]">
                      Stripe Ready
                    </span>
                  </div>
                </div>
              )}

              {activeIndex === 3 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between rounded-2xl border border-[#EFEFEB] bg-[#FAF9F7] p-3.5">
                    <div className="flex items-center gap-3">
                      <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-[#1256D8]">
                        <Image
                          src="/images/doctors/doctor-1.jpg"
                          alt="Dr. Ahmed Hasan"
                          fill
                          unoptimized
                          sizes="44px"
                          className="object-cover object-top"
                        />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#0D0D0D]">
                          Dr. Ahmed Hasan
                        </p>
                        <p className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-700">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          HD Video Consultation Live
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EFEFEB] text-[#0D0D0D]">
                        <Mic className="h-3.5 w-3.5" />
                      </span>
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1256D8] text-white">
                        <Video className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#DCE5F9] bg-[#F3F6FD] p-4">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#1256D8]">
                        <FileText className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-[#0D0D0D]">
                          Digital Prescription &amp; Notes
                        </p>
                        <p className="text-xs text-[#61625E]">
                          Issued instantly after consultation
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full bg-white px-3 py-1 font-mono text-[10px] font-semibold text-[#1256D8]">
                      PDF
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Stage Action Bar */}
            <div className="relative z-10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-1.5">
                {STEPS.map((s, idx) => (
                  <button
                    key={s.step}
                    type="button"
                    aria-label={`Preview step ${s.step}`}
                    onClick={() => setActiveIndex(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      idx === activeIndex
                        ? "w-6 bg-white"
                        : "w-1.5 bg-white/40 hover:bg-white/75"
                    }`}
                  />
                ))}
              </div>

              <Link
                href={current.ctaHref}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-medium text-[#0D0D0D] shadow-[0_4px_14px_rgba(13,13,13,0.12)] transition hover:bg-[#FAF9F7]"
              >
                {current.ctaLabel} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .mc-step-progress {
          animation: mc-step-fill ${AUTO_INTERVAL_MS}ms linear forwards;
        }
        .mc-workflow-panel {
          animation: mc-panel-in 420ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        @keyframes mc-step-fill {
          from {
            width: 0%;
          }
          to {
            width: 100%;
          }
        }
        @keyframes mc-panel-in {
          from {
            opacity: 0;
            transform: translateY(12px) scale(0.985);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>
    </section>
  );
}
