"use client";

import { CheckCircle2, MapPin, Search, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { PageBanner } from "@/components/PageBanner";
import { apiFetch } from "@/lib/api";
import type { AuthUser, Department } from "@/types/auth";

function DoctorsCatalogContent() {
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [department, setDepartment] = useState(searchParams.get("department") || "");
  const [location, setLocation] = useState(searchParams.get("location") || "");
  const [minFee, setMinFee] = useState("");
  const [maxFee, setMaxFee] = useState("");
  const [sort, setSort] = useState("rating");
  const [page, setPage] = useState(1);

  const [departments, setDepartments] = useState<Department[]>([]);
  const [doctors, setDoctors] = useState<AuthUser[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ success: boolean; departments: Department[] }>("/departments")
      .then((res) => setDepartments(res.departments || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    async function loadDoctors() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (search) params.set("search", search);
        if (department) params.set("department", department);
        if (location) params.set("location", location);
        if (minFee) params.set("minFee", minFee);
        if (maxFee) params.set("maxFee", maxFee);
        params.set("sort", sort);
        params.set("page", String(page));
        params.set("limit", "9");

        const res = await apiFetch<{
          success: boolean;
          doctors: AuthUser[];
          pagination: { totalPages: number };
        }>(`/doctors?${params.toString()}`);

        if (!active) return;
        setDoctors(res.doctors || []);
        setTotalPages(Math.max(1, res.pagination?.totalPages || 1));
      } catch {
        if (active) setDoctors([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDoctors();
    return () => {
      active = false;
    };
  }, [search, department, location, minFee, maxFee, sort, page]);

  return (
    <main className="flex flex-1 flex-col bg-[#FFFFFF] dark:bg-[#0B0D12]">
      <PageBanner
        eyebrow="SPECIALIST DIRECTORY"
        title="Find verified specialists,"
        mutedTitle="filter by specialty & city"
        subtitle="Explore verified medical professionals and book collision-free telehealth or in-person slots."
      >
        {/* Embedded Glassmorphic Search Bar matching Hero */}
        <div className="mc-glass-search mx-auto max-w-4xl">
          <Search className="h-4 w-4 shrink-0 text-white/80" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search doctor, specialty, or qualification..."
            className="min-w-0 flex-1"
          />
          <span className="hidden h-5 w-px bg-white/25 sm:block" />
          <select
            value={department}
            onChange={(e) => {
              setPage(1);
              setDepartment(e.target.value);
            }}
            className="max-w-[160px]"
          >
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d._id} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
          <span className="hidden h-5 w-px bg-white/25 sm:block" />
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-white/75" />
            <input
              type="text"
              value={location}
              onChange={(e) => {
                setPage(1);
                setLocation(e.target.value);
              }}
              placeholder="City"
              className="w-24"
            />
          </div>
        </div>
      </PageBanner>

      <section className="mx-auto w-full max-w-[1160px] flex-1 px-4 py-12 sm:px-6 lg:px-8">
        {/* Fee & Sort Bar inside Bento Shell */}
        <div className="mc-bento-shell mb-8">
          <div className="mc-bento-card flex flex-wrap items-center justify-between gap-3 px-4 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#939390]">
                FEE RANGE:
              </span>
              <input
                type="number"
                min="0"
                value={minFee}
                onChange={(e) => {
                  setPage(1);
                  setMinFee(e.target.value);
                }}
                placeholder="Min $"
                className="w-24 rounded-full border border-[#E6E6E3] bg-[#F7F7F5] px-3 py-1.5 text-xs outline-none focus:border-[#1256D8]"
              />
              <input
                type="number"
                min="0"
                value={maxFee}
                onChange={(e) => {
                  setPage(1);
                  setMaxFee(e.target.value);
                }}
                placeholder="Max $"
                className="w-24 rounded-full border border-[#E6E6E3] bg-[#F7F7F5] px-3 py-1.5 text-xs outline-none focus:border-[#1256D8]"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#939390]">
                SORT:
              </span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="rounded-full border border-[#E6E6E3] bg-[#F7F7F5] px-3 py-1.5 text-xs font-medium outline-none focus:border-[#1256D8]"
              >
                <option value="rating">Top Rated</option>
                <option value="fee_asc">Fee: Low to High</option>
                <option value="fee_desc">Fee: High to Low</option>
                <option value="experience">Most Experienced</option>
              </select>
            </div>
          </div>
        </div>

        {/* Bento Results Grid */}
        <div className="mc-bento-shell">
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {loading ? (
              Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="mc-bento-card h-52 animate-pulse p-6" />
              ))
            ) : doctors.length > 0 ? (
              doctors.map((doc) => (
                <div
                  key={doc._id}
                  className="mc-bento-card flex flex-col justify-between p-6 transition hover:border-[#1256D8]/40"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <span className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#1256D8] text-sm font-semibold text-white">
                          {doc.profileImage ? (
                            <Image
                              src={doc.profileImage}
                              alt={doc.name}
                              fill
                              unoptimized
                              sizes="48px"
                              className="object-cover object-top"
                            />
                          ) : (
                            doc.name.charAt(0).toUpperCase()
                          )}
                        </span>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h2 className="text-[16px] font-medium text-[#0D0D0D] dark:text-white">
                              {doc.name}
                            </h2>
                            {doc.isVerified && (
                              <CheckCircle2 className="h-4 w-4 text-[#1256D8]" />
                            )}
                          </div>
                          <span className="mt-0.5 inline-block rounded-full bg-[#1256D8]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#1256D8]">
                            {doc.department || "General Medicine"}
                          </span>
                        </div>
                      </div>
                      <span className="mc-mini-pill inline-flex items-center gap-1">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        {doc.averageRating ? doc.averageRating.toFixed(1) : "New"}
                      </span>
                    </div>

                    <p className="mt-4 text-xs text-[#61625E] dark:text-slate-400">
                      {doc.clinicAffiliation || "Telehealth Practice"} ·{" "}
                      {doc.location || "Online"}
                    </p>
                    {doc.qualifications && (
                      <p className="mt-1.5 line-clamp-2 text-xs text-[#61625E]">
                        {doc.qualifications}
                      </p>
                    )}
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
                      View &amp; Book →
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <div className="mc-bento-card col-span-full p-12 text-center text-sm text-[#61625E]">
                No specialists matched your filters.
              </div>
            )}
          </div>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-3">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="mc-mini-pill disabled:opacity-40"
            >
              ← Previous
            </button>
            <span className="font-mono text-xs text-[#61625E]">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="mc-mini-pill disabled:opacity-40"
            >
              Next →
            </button>
          </div>
        )}
      </section>
    </main>
  );
}

export default function DoctorsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-[#61625E]">
          Loading specialists...
        </div>
      }
    >
      <DoctorsCatalogContent />
    </Suspense>
  );
}
