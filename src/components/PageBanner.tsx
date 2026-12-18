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
      <SiteHeader />
      <div className="mx-auto max-w-5xl px-4 pb-14 pt-28 text-center sm:px-6 lg:px-8">
        {eyebrow && (
          <span className="inline-flex items-center rounded-full border border-white/25 bg-white/15 px-3.5 py-1 font-mono text-[11px] font-medium uppercase tracking-widest text-white backdrop-blur-md">
            {eyebrow}
          </span>
        )}
        <h1 className="mt-4 text-3xl font-normal tracking-[-0.04em] text-white sm:text-5xl sm:leading-[1.08]">
          {title}
          {mutedTitle && (
            <>
              <br />
              <span className="text-white/60">{mutedTitle}</span>
            </>
          )}
        </h1>
        {subtitle && (
          <p className="mx-auto mt-4 max-w-2xl text-base text-white/85 sm:text-lg">
            {subtitle}
          </p>
        )}
        {children && <div className="mt-7">{children}</div>}
      </div>
    </section>
  );
}
