"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Star } from "lucide-react";
import type { AuthUser } from "@/types/auth";

interface VerifiedDoctorsCarouselProps {
  doctors: AuthUser[];
  loading: boolean;
}

export function VerifiedDoctorsCarousel({
  doctors,
  loading,
}: VerifiedDoctorsCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const syncScrollControls = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    syncScrollControls();
    window.addEventListener("resize", syncScrollControls);
    return () => window.removeEventListener("resize", syncScrollControls);
  }, [doctors.length, loading, syncScrollControls]);

  const scrollTrack = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(280, Math.floor(el.clientWidth * 0.72));
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  return (
    <section className="mx-auto w-full max-w-[1160px] px-4 py-14 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#939390]">
            VERIFIED DOCTORS &amp; CLINICS
          </span>
          <h2 className="mt-2 text-3xl font-normal tracking-[-0.04em] text-[#0D0D0D] sm:text-[42px] sm:leading-[1.08] dark:text-white">
            Trusted specialists,{" "}
            <span className="text-[#8D8E88]">ready for consultation</span>
          </h2>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <Link
            href="/doctors"
            className="mc-mini-pill mr-1 inline-flex items-center gap-1.5 transition hover:border-[#1256D8] hover:text-[#1256D8]"
          >
            Explore catalog <ArrowRight className="h-3.5 w-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => scrollTrack(-1)}
            disabled={!canScrollLeft}
            aria-label="Previous verified doctors"
            className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-[#E6E6E3] bg-[#EBEBEB] text-[#61625E] transition duration-200 hover:bg-[#1256D8] hover:border-[#1256D8] hover:text-white disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:border-[#E6E6E3] disabled:hover:bg-[#EBEBEB] disabled:hover:text-[#61625E] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => scrollTrack(1)}
            disabled={!canScrollRight}
            aria-label="Next verified doctors"
            className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-[#1256D8] bg-[#1256D8] text-white transition duration-200 hover:bg-[#0D46B8] disabled:cursor-not-allowed disabled:border-[#E6E6E3] disabled:bg-[#EBEBEB] disabled:text-[#61625E] disabled:opacity-55 dark:disabled:border-slate-800 dark:disabled:bg-slate-900"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="mt-8 flex gap-4 overflow-hidden">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div
              key={idx}
              className="aspect-[4/4.85] w-[256px] shrink-0 animate-pulse rounded-[20px] bg-[#1256D8]/20 sm:w-[272px]"
            />
          ))}
        </div>
      ) : doctors.length > 0 ? (
        <div
          ref={trackRef}
          onScroll={syncScrollControls}
          className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {doctors.map((doc) => (
            <Link
              key={doc._id}
              href={`/doctors/${doc._id}`}
              className="group relative block aspect-[4/4.85] w-[256px] shrink-0 snap-start overflow-hidden rounded-[20px] bg-[#1256D8] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_18px_36px_rgba(18,86,216,0.22)] sm:w-[272px]"
            >
              {doc.profileImage ? (
                <Image
                  src={doc.profileImage}
                  alt={doc.name}
                  fill
                  unoptimized
                  sizes="(max-width: 640px) 256px, 272px"
                  className="object-cover object-bottom origin-bottom transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#1256D8] text-5xl font-medium text-white/30">
                  {doc.name.charAt(0).toUpperCase()}
                </div>
              )}

              {/* Crisp editorial top-left identity */}
              <div className="pointer-events-none absolute inset-x-0 top-0 z-10 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-[17px] font-medium leading-tight tracking-[-0.02em] text-white">
                      {doc.name}
                    </h3>
                    <p className="mt-1 text-[12px] font-normal text-white/80">
                      {doc.department || "General Medicine"}
                    </p>
                  </div>
                  {doc.isVerified && (
                    <span
                      title="Verified Specialist"
                      className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-[#1256D8] shadow-[0_2px_10px_rgba(13,13,13,0.14)]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    </span>
                  )}
                </div>
              </div>

              {/* Hover metadata drawer without cluttering resting portrait */}
              <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10 translate-y-2 opacity-0 transition-all duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100">
                <div className="flex items-center justify-between gap-2 rounded-[14px] bg-white px-3.5 py-2.5 text-[#0D0D0D] shadow-[0_10px_28px_rgba(13,13,13,0.16)]">
                  <div className="min-w-0">
                    <p className="truncate text-[11.5px] font-medium text-[#0D0D0D]">
                      {doc.clinicAffiliation || "MediConnect Clinic"}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#61625E]">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      {doc.averageRating ? doc.averageRating.toFixed(1) : "New"}
                      <span>·</span>
                      <span>${doc.consultationFee ?? 0}</span>
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#1256D8] px-2.5 py-1 text-[11px] font-medium text-white">
                    Book →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="mc-bento-shell mt-8">
          <div className="mc-bento-card p-10 text-center">
            <p className="text-sm text-[#61625E]">
              Verified specialist profiles will appear here once published from
              the database.
            </p>
            <Link
              href="/register"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#1256D8] px-5 py-2 text-xs font-medium text-white"
            >
              Register Specialist Practice <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
