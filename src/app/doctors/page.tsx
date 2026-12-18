"use client";

import { CheckCircle2, MapPin, Search, Star } from "lucide-react";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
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
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          Find Verified Specialists
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Filter specialists by department, location, and consultation fee.
        </p>
      </div>

      {/* Filters */}
      <div className="mt-8 grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Doctor name or qualification..."
            className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#9EA8B1] dark:border-slate-700 dark:bg-slate-950"
          />
        </div>

        <select
          value={department}
          onChange={(e) => {
            setPage(1);
            setDepartment(e.target.value);
          }}
          className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-[#9EA8B1] dark:border-slate-700 dark:bg-slate-950"
        >
          <option value="">All Departments</option>
          {departments.map((d) => (
            <option key={d._id} value={d.name}>
              {d.name}
            </option>
          ))}
        </select>

        <div className="relative">
          <MapPin className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={location}
            onChange={(e) => {
              setPage(1);
              setLocation(e.target.value);
            }}
            placeholder="Location"
            className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#9EA8B1] dark:border-slate-700 dark:bg-slate-950"
          />
        </div>

        <div className="flex gap-2">
          <input
            type="number"
            min="0"
            value={minFee}
            onChange={(e) => {
              setPage(1);
              setMinFee(e.target.value);
            }}
            placeholder="Min $"
            className="w-1/2 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-[#9EA8B1] dark:border-slate-700 dark:bg-slate-950"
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
            className="w-1/2 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-[#9EA8B1] dark:border-slate-700 dark:bg-slate-950"
          />
        </div>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-[#9EA8B1] dark:border-slate-700 dark:bg-slate-950"
        >
          <option value="rating">Top Rated</option>
          <option value="fee_asc">Fee: Low to High</option>
          <option value="fee_desc">Fee: High to Low</option>
          <option value="experience">Most Experienced</option>
        </select>
      </div>

      {/* Results */}
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-48 animate-pulse rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
            />
          ))
        ) : doctors.length > 0 ? (
          doctors.map((doc) => (
            <div
              key={doc._id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                        {doc.name}
                      </h2>
                      {doc.isVerified && <CheckCircle2 className="h-4 w-4 text-[#303030] dark:text-[#FFFFFF]" />}
                    </div>
                    <p className="text-sm font-medium text-[#303030] dark:text-[#FFFFFF] dark:text-[#9EA8B1]">
                      {doc.department || "General Medicine"}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                    <Star className="h-3.5 w-3.5 fill-current" />
                    {doc.averageRating ? doc.averageRating.toFixed(1) : "New"}
                  </span>
                </div>

                <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                  {doc.clinicAffiliation || "Telehealth Practice"} •{" "}
                  {doc.location || "Online"}
                </p>
                {doc.qualifications && (
                  <p className="mt-2 line-clamp-2 text-xs text-slate-600 dark:text-slate-400">
                    {doc.qualifications}
                  </p>
                )}
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-800">
                <span className="text-base font-bold text-slate-900 dark:text-white">
                  ${doc.consultationFee ?? 0}
                </span>
                <Link
                  href={`/doctors/${doc._id}`}
                  className="rounded-xl bg-[#303030] dark:bg-[#FFFFFF] dark:text-[#303030] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#303030]/90 dark:hover:bg-[#EBEBEB]"
                >
                  View &amp; Book
                </Link>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full rounded-2xl border border-dashed border-slate-300 p-12 text-center text-sm text-slate-500 dark:border-slate-700">
            No specialists matched your filters.
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium disabled:opacity-40 dark:border-slate-700"
          >
            Previous
          </button>
          <span className="text-sm text-slate-600 dark:text-slate-400">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium disabled:opacity-40 dark:border-slate-700"
          >
            Next
          </button>
        </div>
      )}
    </main>
  );
}

export default function DoctorsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-slate-500">
          Loading specialists...
        </div>
      }
    >
      <DoctorsCatalogContent />
    </Suspense>
  );
}
