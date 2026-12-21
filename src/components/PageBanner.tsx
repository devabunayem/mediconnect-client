"use client";

import React from "react";
import { CobaltField } from "./CobaltField";
import { SiteHeader } from "./SiteHeader";

interface PageBannerProps {
  eyebrow?: string;
  title: string;
  mutedTitle?: string;
  subtitle?: string;
  children?: React.ReactNode;
}

/**
 * Compact Hero Banner carrying the MediConnect Cobalt Light-Field & Navbar identity
 * across inner pages (/doctors, /about, /contact, /profile, /dashboard/*).
 */
export function PageBanner({
  eyebrow,
  title,
  mutedTitle,
  subtitle,
  children,
}: PageBannerProps) {
  return (
    <section className="mc-page-banner">
      <CobaltField className="mc-hero-field" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-b-[28px] bg-[#0B2F7A]/25 sm:rounded-b-[40px]"
      />
      <SiteHeader />
      <div className="relative z-10 mx-auto max-w-5xl px-4 pb-14 pt-28 text-center sm:px-6 lg:px-8">
        {eyebrow && (
          <span className="inline-flex items-center rounded-full border border-white/30 bg-[#0B2F7A]/35 px-3.5 py-1 font-mono text-[11px] font-medium uppercase tracking-widest text-white backdrop-blur-md">
            {eyebrow}
          </span>
        )}
        <h1 className="mt-4 text-3xl font-normal tracking-[-0.04em] text-white drop-shadow-[0_1px_12px_rgba(11,47,122,0.45)] sm:text-5xl sm:leading-[1.08]">
          {title}
          {mutedTitle && (
            <>
              <br />
              <span className="text-white/80">{mutedTitle}</span>
            </>
          )}
        </h1>
        {subtitle && (
          <p className="mx-auto mt-4 max-w-2xl text-base text-white/95 drop-shadow-[0_1px_8px_rgba(11,47,122,0.4)] sm:text-lg">
            {subtitle}
          </p>
        )}
        {children && <div className="mt-7">{children}</div>}
      </div>
    </section>
  );
}
