"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  PhoneCall,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import type { UniversityProfile } from "@/lib/catalog";
import { UniversityCard } from "./UniversityCard";
import { useEnquiry } from "./EnquiryContext";

export function UniversitiesDirectoryClient({
  initialUniversities,
  initialSource,
  initialMode,
  initialError,
}: {
  initialUniversities: UniversityProfile[];
  initialSource: "database" | "mock" | "unavailable";
  initialMode?: string;
  initialError?: string;
}) {
  const { openEnquiry } = useEnquiry();
  const [universities, setUniversities] = useState<UniversityProfile[]>(initialUniversities);
  const [sourceState, setSourceState] = useState(initialSource);
  const [retrying, setRetrying] = useState(false);

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [stateFilter, setStateFilter] = useState("all");
  const [modeFilter, setModeFilter] = useState(initialMode || "all");
  const [sortBy, setSortBy] = useState<"rank" | "programs" | "lowest_fee" | "name">("rank");

  const availableTypes = useMemo(() => {
    const s = new Set<string>();
    for (const u of universities) {
      if (u.collegeType) s.add(u.collegeType);
    }
    return Array.from(s).sort((a, b) => a.localeCompare(b));
  }, [universities]);

  const availableStates = useMemo(() => {
    const s = new Set<string>();
    for (const u of universities) {
      if (u.state) s.add(u.state);
    }
    return Array.from(s).sort((a, b) => a.localeCompare(b));
  }, [universities]);

  const filtered = useMemo(() => {
    let list = universities.filter((u) => {
      if (typeFilter !== "all" && u.collegeType.toLowerCase() !== typeFilter.toLowerCase()) {
        return false;
      }
      if (stateFilter !== "all" && u.state.toLowerCase() !== stateFilter.toLowerCase()) {
        return false;
      }
      if (
        modeFilter !== "all" &&
        !u.learningMode.toLowerCase().includes(modeFilter.toLowerCase())
      ) {
        return false;
      }
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hay = `${u.fullName} ${u.shortName} ${u.city} ${u.state} ${u.collegeType} ${u.popularSpecialisations.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list = [...list].sort((a, b) => {
      if (sortBy === "programs") return b.programCount - a.programCount;
      if (sortBy === "name") return a.fullName.localeCompare(b.fullName);
      if (sortBy === "lowest_fee") {
        if (a.minFeeInr === null && b.minFeeInr === null) return 0;
        if (a.minFeeInr === null) return 1;
        if (b.minFeeInr === null) return -1;
        return a.minFeeInr - b.minFeeInr;
      }
      if (a.nirfRank != null && b.nirfRank != null) return a.nirfRank - b.nirfRank;
      if (a.nirfRank != null) return -1;
      if (b.nirfRank != null) return 1;
      return (b.bestCompositeScore ?? -1) - (a.bestCompositeScore ?? -1);
    });

    return list;
  }, [universities, typeFilter, stateFilter, modeFilter, search, sortBy]);

  const retryLoad = async () => {
    setRetrying(true);
    try {
      const resp = await fetch("/api/universities");
      if (resp.ok) {
        const data = await resp.json();
        setUniversities(data.universities || []);
        setSourceState(data._source || "database");
      }
    } finally {
      setRetrying(false);
    }
  };

  const resetFilters = () => {
    setSearch("");
    setTypeFilter("all");
    setStateFilter("all");
    setModeFilter("all");
    setSortBy("rank");
  };

  return (
    <div className="t-bg t-text pb-16">
      {/* Header Banner */}
      <section className="border-b border-[var(--border)] bg-[var(--bg-surface)]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <span className="eyebrow">Institutional Directory</span>
              <h1 className="mt-1 text-3xl font-extrabold tracking-tight t-text sm:text-4xl">
                Explore Universities & Institutions
              </h1>
              <p className="mt-2 text-sm leading-relaxed t-muted">
                Browse Indian universities and colleges with recorded NIRF ranks, NAAC grades where
                available, programme lists, and transparent fee ranges.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  openEnquiry({
                    intent: "advisor_callback",
                    source: "universities_header",
                    heading: "Book Free University Shortlist Consultation",
                  })
                }
                className="btn-accent text-xs px-4 py-2.5"
              >
                <PhoneCall size={13} />
                Book Free Consultation
              </button>
              <Link href="/onboard" className="btn-secondary text-xs px-4 py-2.5 font-semibold">
                <Sparkles size={13} className="t-accent" />
                Get Your 2-Min Report
              </Link>
              <Link href="/marketplace" className="btn-primary text-xs px-4 py-2.5">
                Browse Courses
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          {/* Search & Filter Strip */}
          <div className="grid gap-3 md:grid-cols-12">
            <div className="md:col-span-5 relative flex items-center rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3">
              <Search size={17} className="shrink-0 t-faint" aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search university name, city, state or discipline..."
                aria-label="Search universities"
                className="w-full bg-transparent px-3 py-2.5 text-sm t-text placeholder:t-faint focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear university search"
                  className="p-1 t-muted hover:t-text"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="md:col-span-2">
              <select
                aria-label="Institution type"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="form-input text-xs h-full"
              >
                <option value="all">All Institution Types</option>
                {availableTypes.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                aria-label="State"
                value={stateFilter}
                onChange={(e) => setStateFilter(e.target.value)}
                className="form-input text-xs h-full"
              >
                <option value="all">All States</option>
                {availableStates.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                aria-label="Sort institutions"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="form-input text-xs h-full"
              >
                <option value="rank">Sort: Verified Rank / Recommended</option>
                <option value="programs">Sort: Most Programmes</option>
                <option value="lowest_fee">Sort: Lowest Minimum Fee</option>
                <option value="name">Sort: Name (A–Z)</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <span className="font-bold t-text">
              {filtered.length} {filtered.length === 1 ? "institution" : "institutions"} found
            </span>
            {sourceState === "database" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--green-dim)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--green)]">
                <CheckCircle2 size={11} />
                Verified Institutional Index
              </span>
            )}
          </div>
          {(search || typeFilter !== "all" || stateFilter !== "all" || modeFilter !== "all") && (
            <button
              type="button"
              onClick={resetFilters}
              className="font-semibold t-accent hover:underline"
            >
              Reset all filters
            </button>
          )}
        </div>

        {sourceState === "unavailable" && universities.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-10 text-center space-y-3">
            <Building2 size={28} className="mx-auto t-faint" />
            <p className="text-base font-bold t-text">University directory is temporarily unavailable</p>
            <p className="text-xs t-muted max-w-md mx-auto">
              {initialError || "Could not load institutional records right now."}
            </p>
            <button
              type="button"
              onClick={retryLoad}
              disabled={retrying}
              className="btn-primary text-xs px-5 py-2.5"
            >
              <RefreshCw size={14} className={retrying ? "animate-spin" : ""} />
              {retrying ? "Retrying..." : "Retry Loading Directory"}
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-10 text-center space-y-3">
            <p className="text-base font-bold t-text">No universities match those filters</p>
            <p className="text-xs t-muted">
              Note: Online certification courses are listed in the{" "}
              <Link href="/marketplace?mode=online" className="t-accent font-semibold underline">
                Online Course Marketplace
              </Link>
              , while residential campus institutions appear below.
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <button type="button" onClick={resetFilters} className="btn-primary text-xs px-5 py-2">
                Clear Filters
              </button>
              <button
                type="button"
                onClick={() =>
                  openEnquiry({
                    intent: "advisor_callback",
                    source: "universities_empty",
                  })
                }
                className="btn-secondary text-xs px-5 py-2"
              >
                Ask an Advisor
              </button>
            </div>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((uni, idx) => (
              <UniversityCard key={uni.id} uni={uni} index={idx} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
