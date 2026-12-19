"use client";

import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  CreditCard,
  FileText,
  Globe,
  Mic,
  PhoneOff,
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
    num: "1",
    step: "01",
    title: "Find a Specialist",
    description:
      "Search verified doctors and clinics by medical department, city, rating, or consultation fee.",
    ctaLabel: "Browse Specialists",
    ctaHref: "/doctors",
  },
  {
    num: "2",
    step: "02",
    title: "Pick an Available Slot",
    description:
      "Inspect real-time Cal.com-style availability and choose Online Video or In-Person clinic visits.",
    ctaLabel: "Check Open Slots",
    ctaHref: "/doctors",
  },
  {
    num: "3",
    step: "03",
    title: "Instant Secure Payment",
    description:
      "Lock your collision-free appointment slot immediately with transparent pricing and encrypted checkout.",
    ctaLabel: "Go to Dashboard",
    ctaHref: "/dashboard/patient",
  },
  {
    num: "4",
    step: "04",
    title: "Get Consultation",
    description:
      "Connect in a private telehealth session, receive digital prescriptions, and download visit notes.",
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
        <div className="grid items-stretch gap-3 lg:h-[490px] lg:grid-cols-12">
          {/* Mobile & Tablet Compact 1-Screen Step Bar (< lg) */}
          <div className="space-y-3 lg:hidden">
            <div className="grid grid-cols-4 gap-1.5 rounded-[16px] bg-white p-1.5">
              {STEPS.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`flex flex-col items-center justify-center rounded-xl py-2.5 text-center transition-colors duration-200 ${
                      isActive
                        ? "bg-[#1256D8] text-white"
                        : "bg-transparent text-[#61625E] hover:bg-[#F3F6FD]"
                    }`}
                  >
                    <span className="text-[18px] font-medium leading-none tracking-[-0.04em] tabular-nums">
                      {item.num}
                    </span>
                    <span
                      className={`mt-1 line-clamp-1 px-1 text-[10px] font-medium ${
                        isActive ? "text-white/90" : "text-[#8D8E88]"
                      }`}
                    >
                      {item.title.split(" ")[0]}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="rounded-[18px] bg-[#EDF2FC] px-4 py-3.5 dark:bg-blue-950/40">
              <div className="flex items-baseline gap-2.5">
                <span className="text-[22px] font-normal leading-none tracking-[-0.04em] text-[#1256D8] tabular-nums">
                  {current.num}
                </span>
                <h3 className="text-[15.5px] font-medium tracking-[-0.02em] text-[#0D0D0D] dark:text-white">
                  {current.title}
                </h3>
              </div>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#4A4B47] dark:text-slate-300">
                {current.description}
              </p>
            </div>
          </div>

          {/* Desktop Left: Clean Borderless 4-Step Selector with Large Hero-Font Numerals */}
          <div className="hidden h-full flex-col justify-between gap-2 lg:col-span-5 lg:flex">
            {STEPS.map((item, idx) => {
              const isActive = idx === activeIndex;

              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`flex flex-1 flex-col justify-center rounded-[20px] px-6 py-4 text-left transition-colors duration-300 ${
                    isActive
                      ? "bg-[#EDF2FC] dark:bg-blue-950/40"
                      : "bg-transparent hover:bg-white/60 dark:hover:bg-slate-900/40"
                  }`}
                >
                  <div className="flex items-start gap-5">
                    <span
                      className={`w-7 shrink-0 pt-0.5 text-[32px] font-normal leading-none tracking-[-0.05em] tabular-nums transition-colors duration-300 ${
                        isActive
                          ? "text-[#1256D8] dark:text-blue-400"
                          : "text-[#C5C6C0] dark:text-slate-600"
                      }`}
                    >
                      {item.num}
                    </span>

                    <div className="min-w-0 flex-1">
                      <h3
                        className={`text-[17px] font-medium tracking-[-0.02em] transition-colors duration-300 ${
                          isActive
                            ? "text-[#0D0D0D] dark:text-white"
                            : "text-[#585955] dark:text-slate-400"
                        }`}
                      >
                        {item.title}
                      </h3>

                      <p
                        className={`mt-1.5 text-[13px] leading-relaxed transition-colors duration-300 ${
                          isActive
                            ? "text-[#4A4B47] dark:text-slate-300"
                            : "text-[#92938E]"
                        }`}
                      >
                        {item.description}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Fixed-Height Cobalt Preview Stage */}
          <div className="relative isolate flex min-h-[440px] flex-col justify-between overflow-hidden rounded-[22px] bg-[#1256D8] p-6 sm:p-8 lg:col-span-7 lg:h-full">
            <CobaltField className="mc-hero-field" />

            {/* Centered Floating White Stage Card */}
            <div className="relative z-10 flex flex-1 items-center justify-center">
              <div
                key={activeIndex}
                className="mc-workflow-panel w-full rounded-[20px] bg-white p-5 text-[#0D0D0D] shadow-[0_24px_60px_-20px_rgba(8,44,111,0.45)] sm:p-6"
              >
                {activeIndex === 0 && (
                  <div className="space-y-3.5">
                    <div className="flex items-center gap-2.5 rounded-xl border border-[#E6E6E3] bg-[#FAF9F7] px-3.5 py-2.5">
                      <Search className="h-4 w-4 shrink-0 text-[#1256D8]" />
                      <span className="truncate text-xs font-medium text-[#0D0D0D]">
                        Cardiology · Dhaka · Verified
                      </span>
                      <span className="ml-auto shrink-0 rounded-full bg-[#1256D8] px-2.5 py-0.5 text-[10px] font-medium text-white">
                        2 Matches
                      </span>
                    </div>

                    {[
                      {
                        name: "Dr. Ahmed Hasan",
                        dept: "Cardiology · 14+ yrs exp",
                        next: "Tomorrow · 09:30 AM",
                        fee: "$95",
                        rating: "4.95",
                        img: "/images/doctors/doctor-1.jpg",
                      },
                      {
                        name: "Dr. Nusrat Rahman",
                        dept: "Neurology · 11+ yrs exp",
                        next: "Tomorrow · 02:00 PM",
                        fee: "$110",
                        rating: "4.92",
                        img: "/images/doctors/doctor-2.jpg",
                      },
                    ].map((doc) => (
                      <div
                        key={doc.name}
                        className="rounded-2xl border border-[#EFEFEB] p-3.5"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[#1256D8]">
                              <Image
                                src={doc.img}
                                alt={doc.name}
                                fill
                                unoptimized
                                sizes="48px"
                                className="object-cover object-top"
                              />
                            </div>
                            <div>
                              <div className="flex items-center gap-1.5">
                                <p className="text-sm font-semibold text-[#0D0D0D]">
                                  {doc.name}
                                </p>
                                <CheckCircle2 className="h-3.5 w-3.5 text-[#1256D8]" />
                              </div>
                              <p className="text-xs text-[#61625E]">{doc.dept}</p>
                            </div>
                          </div>

                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#E6E6E3] bg-white px-2.5 py-1 text-[11px] font-medium text-[#0D0D0D]">
                            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                            {doc.rating}
                          </span>
                        </div>

                        <div className="mt-3 flex items-center justify-between border-t border-[#F4F4F1] pt-2.5 text-[11.5px]">
                          <span className="inline-flex items-center gap-1.5 text-emerald-700">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            Next: {doc.next}
                          </span>
                          <span className="font-semibold text-[#0D0D0D]">
                            {doc.fee}{" "}
                            <span className="font-normal text-[#8D8E88]">
                              / visit
                            </span>
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeIndex === 1 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-[#0D0D0D]">
                          Select Date &amp; Format
                        </p>
                        <p className="text-xs text-[#61625E]">
                          30-minute consultation session
                        </p>
                      </div>
                      <div className="inline-flex shrink-0 rounded-full border border-[#E6E6E3] bg-[#FAF9F7] p-0.5 text-[11px] font-medium whitespace-nowrap">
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
                          className={`rounded-xl border px-3 py-2.5 text-center ${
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

                    <div className="flex items-center justify-between border-t border-[#F4F4F1] pt-3 text-[11px] text-[#61625E]">
                      <span className="inline-flex items-center gap-1.5">
                        <Globe className="h-3.5 w-3.5 text-[#1256D8]" />
                        Asia/Dhaka (GMT+6)
                      </span>
                      <span className="font-mono">2 open · 1 booked</span>
                    </div>
                  </div>
                )}

                {activeIndex === 2 && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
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
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#0D0D0D]">
                            Dr. Ahmed Hasan
                          </p>
                          <p className="text-xs text-[#61625E]">
                            Fri, Dec 19 · 09:30 AM · Online Video
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700 whitespace-nowrap">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Slot Locked
                      </span>
                    </div>

                    <div className="space-y-2.5 rounded-2xl border border-[#EFEFEB] bg-[#FAF9F7] p-4 text-xs text-[#4A4B47]">
                      <div className="flex items-center justify-between">
                        <span>Specialist Consultation Fee</span>
                        <span className="font-semibold text-[#0D0D0D]">$95.00</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Platform Reservation Fee</span>
                        <span className="font-semibold text-[#0D0D0D]">$0.00</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Collision Protection</span>
                        <span className="font-medium text-emerald-700">Included</span>
                      </div>
                      <div className="flex items-center justify-between border-t border-[#E6E6E3] pt-2.5 text-sm font-semibold text-[#0D0D0D]">
                        <span>Total Payable</span>
                        <span>$95.00</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 rounded-xl bg-[#0D0D0D] px-3.5 py-3 text-xs font-medium text-white sm:px-4">
                      <span className="inline-flex min-w-0 items-center gap-2">
                        <CreditCard className="h-4 w-4 shrink-0 text-white/80" />
                        <span className="truncate">Encrypted Payment Verified</span>
                      </span>
                      <span className="shrink-0 whitespace-nowrap rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-[#0D0D0D]">
                        Stripe Ready
                      </span>
                    </div>
                  </div>
                )}

                {activeIndex === 3 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#EFEFEB] bg-[#FAF9F7] p-3.5">
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[#1256D8]">
                          <Image
                            src="/images/doctors/doctor-1.jpg"
                            alt="Dr. Ahmed Hasan"
                            fill
                            unoptimized
                            sizes="48px"
                            className="object-cover object-top"
                          />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[#0D0D0D]">
                            Dr. Ahmed Hasan
                          </p>
                          <p className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-700">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            HD Video Live · 12:40
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#0D0D0D] border border-[#E6E6E3]">
                          <Mic className="h-3.5 w-3.5" />
                        </span>
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1256D8] text-white">
                          <Video className="h-3.5 w-3.5" />
                        </span>
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-600 text-white">
                          <PhoneOff className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#DCE5F9] bg-[#F3F6FD] p-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#1256D8]">
                          <FileText className="h-4 w-4" />
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-[#0D0D0D]">
                            Digital Prescription &amp; Notes
                          </p>
                          <p className="text-xs text-[#61625E]">
                            2 medications · Signed by specialist
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full bg-white px-3 py-1 font-mono text-[10px] font-semibold text-[#1256D8]">
                        PDF
                      </span>
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-[#EFEFEB] bg-white px-4 py-3 text-xs">
                      <span className="inline-flex items-center gap-2 font-medium text-[#0D0D0D]">
                        <Calendar className="h-3.5 w-3.5 text-[#1256D8]" />
                        Follow-up Recommended
                      </span>
                      <span className="font-mono text-[11px] text-[#61625E]">
                        Dec 26, 2026
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Stage Dots & Action Link */}
            <div className="relative z-10 mt-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-1.5">
                {STEPS.map((s, idx) => (
                  <button
                    key={s.step}
                    type="button"
                    aria-label={`Preview step ${s.num}`}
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
        .mc-workflow-panel {
          animation: mc-panel-in 400ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        @keyframes mc-panel-in {
          from {
            opacity: 0;
            transform: translateY(10px) scale(0.988);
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
