"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  CalendarClock,
  CheckCircle2,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Star,
  Video,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { PageBanner } from "@/components/PageBanner";
import { CustomSelect } from "@/components/ui/custom-select";
import { apiFetch } from "@/lib/api";
import type { AuthUser, Department } from "@/types/auth";

const FEE_PRESETS = [
  { label: "Any fee", min: "", max: "" },
  { label: "Under $80", min: "", max: "79" },
  { label: "$80 – $100", min: "80", max: "100" },
  { label: "$100+", min: "101", max: "" },
];

const RATING_OPTIONS = [
  { label: "Any rating", value: "" },
  { label: "4.5+ Stars", value: "4.5" },
  { label: "4.8+ Stars", value: "4.8" },
  { label: "4.9+ Stars", value: "4.9" },
];

const EXPERIENCE_OPTIONS = [
  { label: "Any experience", value: "" },
  { label: "5+ years", value: "5" },
  { label: "10+ years", value: "10" },
  { label: "15+ years", value: "15" },
];

function DoctorsCatalogContent() {
  const searchParams = useSearchParams();
  const initialDept = searchParams.get("department")?.trim() || "";

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [selectedDepartments, setSelectedDepartments] = useState<string[]>(
    initialDept ? [initialDept] : []
  );
  const [location, setLocation] = useState(searchParams.get("location") || "");
  const [mode, setMode] = useState<string>("");
  const [minFee, setMinFee] = useState("");
  const [maxFee, setMaxFee] = useState("");
  const [minRating, setMinRating] = useState("");
  const [minExperience, setMinExperience] = useState("");
  const [sort, setSort] = useState("rating");
  const [page, setPage] = useState(1);
  const [showMoreFilters, setShowMoreFilters] = useState(false);

  const [departments, setDepartments] = useState<Department[]>([]);
  const [doctors, setDoctors] = useState<AuthUser[]>([]);
  const [totalCount, setTotalCount] = useState(0);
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
        if (search.trim()) params.set("search", search.trim());
        if (selectedDepartments.length > 0) {
          params.set("departments", selectedDepartments.join(","));
        }
        if (location.trim()) params.set("location", location.trim());
        if (mode) params.set("mode", mode);
        if (minFee) params.set("minFee", minFee);
        if (maxFee) params.set("maxFee", maxFee);
        if (minRating) params.set("minRating", minRating);
        if (minExperience) params.set("minExperience", minExperience);
        params.set("sort", sort);
        params.set("page", String(page));
        params.set("limit", "12");

        const res = await apiFetch<{
          success: boolean;
          doctors: AuthUser[];
          pagination: { total: number; totalPages: number };
        }>(`/doctors?${params.toString()}`);

        if (!active) return;
        setDoctors(res.doctors || []);
        setTotalCount(res.pagination?.total ?? (res.doctors || []).length);
        setTotalPages(Math.max(1, res.pagination?.totalPages || 1));
      } catch {
        if (active) {
          setDoctors([]);
          setTotalCount(0);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDoctors();
    return () => {
      active = false;
    };
  }, [
    search,
    selectedDepartments,
    location,
    mode,
    minFee,
    maxFee,
    minRating,
    minExperience,
    sort,
    page,
  ]);

  const toggleDepartment = (deptName: string) => {
    setPage(1);
    setSelectedDepartments((prev) =>
      prev.includes(deptName)
        ? prev.filter((item) => item !== deptName)
        : [...prev, deptName]
    );
  };

  const advancedFilterCount = useMemo(() => {
    let count = 0;
    if (minFee || maxFee) count += 1;
    if (minRating) count += 1;
    if (minExperience) count += 1;
    return count;
  }, [minFee, maxFee, minRating, minExperience]);

  const totalActiveFilters = useMemo(() => {
    let count = selectedDepartments.length + advancedFilterCount;
    if (search.trim()) count += 1;
    if (location.trim()) count += 1;
    if (mode) count += 1;
    return count;
  }, [selectedDepartments.length, advancedFilterCount, search, location, mode]);

  const resetAllFilters = () => {
    setPage(1);
    setSearch("");
    setSelectedDepartments([]);
    setLocation("");
    setMode("");
    setMinFee("");
    setMaxFee("");
    setMinRating("");
    setMinExperience("");
    setSort("rating");
  };

  return (
    <main className="flex flex-1 flex-col bg-[#FFFFFF] dark:bg-[#0B0D12]">
      {/* Clean Top Cobalt Banner without redundant search bar */}
      <PageBanner
        eyebrow="SPECIALIST DIRECTORY"
        title="Find verified specialists,"
        mutedTitle="personalized to your care"
        subtitle="Browse board-certified doctors and trusted clinics, combine multi-criteria filters, and book collision-free consultations."
      />

      <section className="mx-auto w-full max-w-[1180px] flex-1 px-4 py-10 sm:px-6 lg:px-8">
        {/* Unified Multi-Filter Command Bar (White Surface Only) */}
        <div className="mb-10 rounded-[26px] border border-[#E6E6E3] bg-white p-4 shadow-[0_12px_36px_rgba(13,13,13,0.05)] sm:p-5 dark:border-slate-800 dark:bg-[#11141B]">
          {/* Primary Segmented Search & Inline Multi-Select Controls */}
          {/* Unified Minimal Search Bar: 1-row on mobile/tablet, full inline on lg+ */}
          <div className="flex items-center gap-2 rounded-[20px] border border-[#EAEAE5] bg-[#FAF9F7] p-1.5 sm:p-2 lg:gap-0 dark:border-slate-800 dark:bg-slate-900/70">
            {/* Keyword Search */}
            <div className="flex min-w-0 flex-1 items-center gap-2.5 px-3 py-2">
              <Search className="h-4 w-4 shrink-0 text-[#1256D8]" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setPage(1);
                  setSearch(e.target.value);
                }}
                placeholder="Search doctor, specialty, or condition (e.g. migraine)..."
                className="w-full min-w-0 bg-transparent text-[13.5px] font-medium text-[#0D0D0D] placeholder:font-normal placeholder:text-[#8D8E88] outline-none dark:text-white"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setPage(1);
                    setSearch("");
                  }}
                  aria-label="Clear search query"
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E6E6E3] text-[#4A4B47] transition hover:bg-[#1256D8] hover:text-white"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            {/* Desktop Inline City */}
            <span className="hidden h-6 w-px bg-[#E2E2DD] lg:block dark:bg-slate-700" />
            <div className="hidden items-center gap-2 px-3 py-2 lg:flex lg:w-[155px]">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#7A7B76]" />
              <input
                type="text"
                list="mc-city-list"
                value={location}
                onChange={(e) => {
                  setPage(1);
                  setLocation(e.target.value);
                }}
                placeholder="All Cities"
                className="w-full min-w-0 bg-transparent text-[13px] font-medium text-[#0D0D0D] placeholder:font-normal placeholder:text-[#8D8E88] outline-none dark:text-white"
              />
              <datalist id="mc-city-list">
                <option value="Dhaka" />
                <option value="Chattogram" />
                <option value="Sylhet" />
                <option value="Rajshahi" />
              </datalist>
            </div>

            {/* Desktop Inline Mode */}
            <span className="hidden h-6 w-px bg-[#E2E2DD] lg:block dark:bg-slate-700" />
            <div className="hidden items-center gap-2 px-3 py-1.5 lg:flex lg:w-[168px]">
              <Video className="h-3.5 w-3.5 shrink-0 text-[#7A7B76]" />
              <CustomSelect
                value={mode}
                onChange={(val) => {
                  setPage(1);
                  setMode(val);
                }}
                ariaLabel="Consultation mode"
                size="sm"
                options={[
                  { value: "", label: "All Modes" },
                  { value: "Online", label: "Online Video" },
                  { value: "In-Person", label: "In-Person Visit" },
                ]}
                triggerClassName="border-0 bg-transparent px-0 py-1 text-[13px] font-medium shadow-none focus-visible:ring-0"
                menuClassName="w-44"
              />
            </div>

            {/* Desktop Inline Sort */}
            <span className="hidden h-6 w-px bg-[#E2E2DD] lg:block dark:bg-slate-700" />
            <div className="hidden items-center gap-2 px-3 py-1.5 lg:flex lg:w-[178px]">
              <span className="shrink-0 font-sans text-[11px] font-medium text-[#8A8B85]">
                Sort
              </span>
              <CustomSelect
                value={sort}
                onChange={(val) => {
                  setPage(1);
                  setSort(val);
                }}
                ariaLabel="Sort specialists"
                size="sm"
                align="right"
                options={[
                  { value: "rating", label: "Top Rated" },
                  { value: "experience", label: "Most Experienced" },
                  { value: "fee_asc", label: "Fee: Low to High" },
                  { value: "fee_desc", label: "Fee: High to Low" },
                ]}
                triggerClassName="border-0 bg-transparent px-0 py-1 text-[13px] font-medium shadow-none focus-visible:ring-0"
                menuClassName="w-48"
              />
            </div>

            {/* Compact Filters Button */}
            <div className="flex shrink-0 items-center lg:pl-2">
              <button
                type="button"
                onClick={() => setShowMoreFilters((prev) => !prev)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-[14px] px-3.5 py-2.5 text-xs font-medium transition sm:px-4 ${
                  showMoreFilters || advancedFilterCount > 0
                    ? "bg-[#1256D8] text-white shadow-[0_4px_14px_rgba(18,86,216,0.24)]"
                    : "bg-[#0D0D0D] text-white hover:bg-[#1256D8] dark:bg-white dark:text-[#0D0D0D]"
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Filters</span>
                {advancedFilterCount > 0 && (
                  <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 text-[10px] font-semibold text-[#1256D8]">
                    {advancedFilterCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Expandable Multi-Filter Drawer (includes City/Mode/Sort on mobile/tablet!) */}
          <AnimatePresence initial={false}>
            {showMoreFilters && (
              <motion.div
                key="more-filters"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <div className="mt-3 space-y-4 rounded-[18px] border border-[#EAEAE5] bg-[#FAF9F7] p-4 dark:border-slate-800 dark:bg-slate-900/50">
                  {/* Mobile/Tablet Quick Controls (hidden on lg+) */}
                  <div className="grid gap-3 border-b border-[#EAEAE5] pb-4 sm:grid-cols-3 lg:hidden dark:border-slate-800">
                    <div>
                      <span className="mb-1.5 block font-sans text-[11px] font-medium text-[#61625E]">
                        City
                      </span>
                      <div className="flex items-center gap-2 rounded-xl border border-[#E6E6E3] bg-white px-3 py-2">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#7A7B76]" />
                        <input
                          type="text"
                          list="mc-city-list"
                          value={location}
                          onChange={(e) => {
                            setPage(1);
                            setLocation(e.target.value);
                          }}
                          placeholder="All Cities"
                          className="w-full min-w-0 bg-transparent text-xs font-medium text-[#0D0D0D] outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <span className="mb-1.5 block font-sans text-[11px] font-medium text-[#61625E]">
                        Consultation Mode
                      </span>
                      <CustomSelect
                        value={mode}
                        onChange={(val) => {
                          setPage(1);
                          setMode(val);
                        }}
                        ariaLabel="Consultation mode"
                        size="sm"
                        options={[
                          { value: "", label: "All Modes" },
                          { value: "Online", label: "Online Video" },
                          { value: "In-Person", label: "In-Person Visit" },
                        ]}
                      />
                    </div>
                    <div>
                      <span className="mb-1.5 block font-sans text-[11px] font-medium text-[#61625E]">
                        Sort By
                      </span>
                      <CustomSelect
                        value={sort}
                        onChange={(val) => {
                          setPage(1);
                          setSort(val);
                        }}
                        ariaLabel="Sort specialists"
                        size="sm"
                        options={[
                          { value: "rating", label: "Top Rated" },
                          { value: "experience", label: "Most Experienced" },
                          { value: "fee_asc", label: "Fee: Low to High" },
                          { value: "fee_desc", label: "Fee: High to Low" },
                        ]}
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {/* Fee Range + Presets */}
              <div>
                <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#939390]">
                  Consultation Fee Budget
                </span>
                <div className="mt-2 flex items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    value={minFee}
                    onChange={(e) => {
                      setPage(1);
                      setMinFee(e.target.value);
                    }}
                    placeholder="Min $"
                    className="w-full rounded-xl border border-[#E2E2DD] bg-white px-3 py-1.5 text-xs font-medium outline-none focus:border-[#1256D8] dark:border-slate-700 dark:bg-slate-900"
                  />
                  <span className="text-xs text-[#939390]">–</span>
                  <input
                    type="number"
                    min="0"
                    value={maxFee}
                    onChange={(e) => {
                      setPage(1);
                      setMaxFee(e.target.value);
                    }}
                    placeholder="Max $"
                    className="w-full rounded-xl border border-[#E2E2DD] bg-white px-3 py-1.5 text-xs font-medium outline-none focus:border-[#1256D8] dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {FEE_PRESETS.map((preset) => {
                    const isSelected = minFee === preset.min && maxFee === preset.max;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setPage(1);
                          setMinFee(preset.min);
                          setMaxFee(preset.max);
                        }}
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                          isSelected
                            ? "border-[#1256D8] bg-[#1256D8] text-white"
                            : "border-[#E2E2DD] bg-white text-[#61625E] hover:border-[#1256D8] hover:text-[#1256D8]"
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Minimum Rating Filter */}
              <div>
                <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#939390]">
                  Minimum Patient Rating
                </span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {RATING_OPTIONS.map((opt) => {
                    const active = minRating === opt.value;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => {
                          setPage(1);
                          setMinRating(opt.value);
                        }}
                        className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                          active
                            ? "border-[#1256D8] bg-[#1256D8] text-white"
                            : "border-[#E2E2DD] bg-white text-[#4A4B47] hover:border-[#1256D8] hover:text-[#1256D8]"
                        }`}
                      >
                        {opt.value && (
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        )}
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Minimum Experience Filter */}
              <div>
                <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#939390]">
                  Clinical Experience
                </span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {EXPERIENCE_OPTIONS.map((opt) => {
                    const active = minExperience === opt.value;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => {
                          setPage(1);
                          setMinExperience(opt.value);
                        }}
                        className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                          active
                            ? "border-[#1256D8] bg-[#1256D8] text-white"
                            : "border-[#E2E2DD] bg-white text-[#4A4B47] hover:border-[#1256D8] hover:text-[#1256D8]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Specialty Chips + Live Count */}
          <div className="mt-3.5 flex flex-col gap-2.5 border-t border-[#EFEFEB] pt-3.5 md:flex-row md:items-center md:justify-between dark:border-slate-800">
            <div className="flex min-w-0 flex-1 flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] md:flex-wrap md:overflow-visible [&::-webkit-scrollbar]:hidden">
              <button
                type="button"
                onClick={() => {
                  setPage(1);
                  setSelectedDepartments([]);
                }}
                className={`shrink-0 rounded-full border px-3.5 py-2 text-xs font-medium transition ${
                  selectedDepartments.length === 0
                    ? "border-[#0D0D0D] bg-[#0D0D0D] text-white dark:border-white dark:bg-white dark:text-[#0D0D0D]"
                    : "border-[#E6E6E3] bg-[#F7F7F5] text-[#61625E] hover:border-[#1256D8] hover:text-[#1256D8]"
                }`}
              >
                All Specialties
              </button>

              {departments.map((dept) => {
                const isActive = selectedDepartments.includes(dept.name);
                return (
                  <button
                    key={dept._id}
                    type="button"
                    onClick={() => toggleDepartment(dept.name)}
                    className={`shrink-0 rounded-full border px-3.5 py-2 text-xs font-medium transition ${
                      isActive
                        ? "border-[#1256D8] bg-[#1256D8] text-white shadow-[0_4px_12px_rgba(18,86,216,0.2)]"
                        : "border-[#E6E6E3] bg-white text-[#4A4B47] hover:border-[#1256D8]/60 hover:text-[#1256D8] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                    }`}
                  >
                    {dept.name}
                  </button>
                );
              })}
            </div>

            <div className="hidden shrink-0 items-center gap-3 sm:flex">
              <span className="font-sans text-xs font-medium text-[#7A7B76]">
                {loading
                  ? "Searching..."
                  : `${totalCount} verified specialist${totalCount === 1 ? "" : "s"}`}
              </span>
              {totalActiveFilters > 0 && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E6E6E3] bg-[#FAF9F7] px-3 py-1 text-[11.5px] font-medium text-[#0D0D0D] transition hover:border-[#1256D8] hover:text-[#1256D8] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  <RotateCcw className="h-3 w-3" />
                  Clear ({totalActiveFilters})
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Tall Editorial Portrait Cards Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {loading ? (
            Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="flex flex-col overflow-hidden rounded-[24px] border border-[#E6E6E3] bg-white dark:border-slate-800 dark:bg-[#11141B]"
              >
                <div className="mc-skeleton-cobalt relative aspect-[4/4.45] w-full overflow-hidden">
                  <div className="flex items-center justify-between p-3.5">
                    <div className="h-6 w-20 rounded-full bg-white/85" />
                    <div className="h-6 w-20 rounded-full bg-white/85" />
                  </div>
                  <div className="absolute inset-x-12 bottom-0 h-[64%] rounded-t-[56px] bg-white/25" />
                </div>
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="mc-skeleton h-6 w-24 rounded-full" />
                      <div className="mc-skeleton h-3.5 w-16 rounded" />
                    </div>
                    <div className="mc-skeleton mt-3.5 h-6 w-3/5 rounded-md" />
                    <div className="mc-skeleton mt-2 h-3.5 w-4/5 rounded" />
                    <div className="mt-4 space-y-2 border-t border-[#F2F2EE] pt-3.5 dark:border-slate-800">
                      <div className="mc-skeleton h-3.5 w-3/4 rounded" />
                      <div className="mc-skeleton h-3.5 w-2/3 rounded" />
                    </div>
                    <div className="mc-skeleton mt-3 h-3 w-full rounded" />
                    <div className="mc-skeleton mt-1.5 h-3 w-5/6 rounded" />
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-[#EFEFEB] pt-4 dark:border-slate-800">
                    <div className="space-y-1.5">
                      <div className="mc-skeleton h-2.5 w-20 rounded" />
                      <div className="mc-skeleton h-6 w-16 rounded" />
                    </div>
                    <div className="mc-skeleton h-9 w-28 rounded-full" />
                  </div>
                </div>
              </div>
            ))
          ) : doctors.length > 0 ? (
            doctors.map((doc) => (
              <article
                key={doc._id}
                className="group flex flex-col overflow-hidden rounded-[24px] border border-[#E6E6E3] bg-white transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_22px_48px_rgba(13,13,13,0.08)] dark:border-slate-800 dark:bg-[#11141B]"
              >
                {/* Large Cobalt-Blue Portrait Showcase */}
                <Link
                  href={`/doctors/${doc._id}`}
                  className="relative block aspect-[4/4.45] w-full overflow-hidden bg-[#1256D8]"
                >
                  {doc.profileImage ? (
                    <Image
                      src={doc.profileImage}
                      alt={doc.name}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
                      className="object-cover object-bottom origin-bottom transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#1256D8] text-6xl font-medium text-white/30">
                      {doc.name.charAt(0).toUpperCase()}
                    </div>
                  )}

                  {/* Top Metadata Pills tucked cleanly inside upper cobalt headroom */}
                  <div className="pointer-events-none absolute inset-x-3.5 top-3.5 flex items-center justify-between gap-2">
                    {doc.isVerified ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-[11px] font-medium text-[#0D0D0D] shadow-[0_4px_14px_rgba(13,13,13,0.12)]">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#1256D8]" />
                        Verified
                      </span>
                    ) : (
                      <span />
                    )}

                    <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-[11.5px] font-medium text-[#0D0D0D] shadow-[0_4px_14px_rgba(13,13,13,0.12)]">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      {doc.averageRating ? doc.averageRating.toFixed(2) : "New"}
                      {doc.totalReviews > 0 && (
                        <span className="text-[#61625E]">({doc.totalReviews})</span>
                      )}
                    </span>
                  </div>
                </Link>

                {/* Detailed Clinical Card Content Below Photo */}
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center rounded-full bg-[#1256D8]/10 px-3 py-1 text-[11px] font-medium text-[#1256D8] dark:bg-blue-500/15 dark:text-blue-300">
                        {doc.department || "General Medicine"}
                      </span>
                      {doc.experienceYears !== undefined && (
                        <span className="font-mono text-[11px] font-medium text-[#7A7B76]">
                          {doc.experienceYears}+ yrs exp
                        </span>
                      )}
                    </div>

                    <Link href={`/doctors/${doc._id}`} className="mt-3 block">
                      <h2 className="text-[21px] font-medium leading-snug tracking-[-0.03em] text-[#0D0D0D] transition-colors group-hover:text-[#1256D8] dark:text-white">
                        {doc.name}
                      </h2>
                    </Link>

                    <p className="mt-1 min-h-[20px] line-clamp-1 text-[13px] font-medium text-[#4A4B47] dark:text-slate-300">
                      {doc.qualifications || "Verified Medical Specialist"}
                    </p>

                    <div className="mt-4 space-y-2 border-t border-[#F2F2EE] pt-3.5 text-[12.5px] text-[#61625E] dark:border-slate-800 dark:text-slate-400">
                      <div className="flex items-center gap-2">
                        <Building2 className="h-3.5 w-3.5 shrink-0 text-[#1256D8]" />
                        <span className="truncate">
                          {doc.clinicAffiliation || "Telehealth Practice"} ·{" "}
                          {doc.location || "Online"}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <CalendarClock
                          className={`h-3.5 w-3.5 shrink-0 ${
                            (doc.openSlotsCount ?? 0) > 0
                              ? "text-emerald-600"
                              : "text-[#939390]"
                          }`}
                        />
                        {(doc.openSlotsCount ?? 0) > 0 ? (
                          <span className="font-medium text-emerald-700 dark:text-emerald-400">
                            {doc.openSlotsCount} open slot
                            {doc.openSlotsCount === 1 ? "" : "s"}
                            {doc.availableModes && doc.availableModes.length > 0
                              ? ` · ${doc.availableModes.join(" & ")}`
                              : ""}
                          </span>
                        ) : (
                          <span>Check profile for upcoming schedule</span>
                        )}
                      </div>
                    </div>

                    <p className="mt-3 min-h-[42px] line-clamp-2 text-[13px] leading-relaxed text-[#61625E] dark:text-slate-400">
                      {doc.bio ||
                        "Experienced specialist offering online and in-person consultations."}
                    </p>
                  </div>

                  {/* Card Footer: Fee & Action */}
                  <div className="mt-6 flex items-center justify-between border-t border-[#EFEFEB] pt-4 dark:border-slate-800">
                    <div>
                      <span className="block font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#939390]">
                        Consultation Fee
                      </span>
                      <p className="text-[22px] font-semibold tracking-[-0.03em] text-[#0D0D0D] dark:text-white">
                        ${doc.consultationFee ?? 0}
                        <span className="ml-1 text-[11.5px] font-normal text-[#8D8E88]">
                          / visit
                        </span>
                      </p>
                    </div>

                    <Link
                      href={`/doctors/${doc._id}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#0D0D0D] px-5 py-2.5 text-xs font-medium text-white transition group-hover:bg-[#1256D8] dark:bg-white dark:text-[#0D0D0D] dark:group-hover:bg-[#1256D8] dark:group-hover:text-white"
                    >
                      View &amp; Book <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            ))
          ) : (
            <div className="col-span-full rounded-[24px] border border-[#E6E6E3] bg-[#FAF9F7] p-14 text-center dark:border-slate-800 dark:bg-slate-900">
              <p className="text-base font-medium text-[#0D0D0D] dark:text-white">
                No verified specialists matched your selected filters
              </p>
              <p className="mt-1.5 text-sm text-[#61625E]">
                Try removing a filter or resetting specialties to browse all available
                doctors.
              </p>
              {totalActiveFilters > 0 && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#1256D8] px-5 py-2.5 text-xs font-medium text-white transition hover:bg-[#0D46B8]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset all filters
                </button>
              )}
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-12 flex items-center justify-center gap-3">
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
