"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Bookmark,
  BookOpen,
  Building2,
  Calculator,
  CheckCircle2,
  ChevronDown,
  Clock,
  Compass,
  ExternalLink,
  FileText,
  GitCompareArrows,
  GraduationCap,
  HelpCircle,
  Laptop,
  MapPin,
  PhoneCall,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Wallet,
  X,
} from "lucide-react";
import type { UnifiedCatalogItem } from "@/lib/catalog";
import { CourseListingCard } from "./CourseListingCard";
import { useShortlist } from "./ShortlistContext";
import { useEnquiry } from "./EnquiryContext";

const PAGE_SIZE = 12;

const FEATURED_CATEGORIES = [
  { id: "all", label: "All Programmes" },
  { id: "UG", label: "Undergraduate (UG)" },
  { id: "PG", label: "Postgraduate (PG)" },
  { id: "online", label: "Online Courses & Degrees" },
  { id: "Certification", label: "Certifications" },
  { id: "Exam Prep", label: "Test & Exam Prep" },
];

const POPULAR_SPECIALISATIONS = [
  "AI",
  "Data Science",
  "Cloud",
  "Computer Science",
  "Finance",
  "Management",
  "Python",
  "Analytics",
  "Design",
  "Law",
];

const BUDGET_PRESETS = [
  { id: "any", label: "Any Budget", max: null },
  { id: "15k", label: "Under ₹15,000", max: 15000 },
  { id: "50k", label: "Under ₹50,000", max: 50000 },
  { id: "5l", label: "Under ₹5 Lakhs", max: 500000 },
  { id: "15l", label: "Under ₹15 Lakhs", max: 1500000 },
  { id: "25l", label: "Under ₹25 Lakhs", max: 2500000 },
];

const DURATION_OPTIONS = [
  { id: "any", label: "Any Duration" },
  { id: "short", label: "Short-Term (<= 3 months)" },
  { id: "medium", label: "6 months – 2 years" },
  { id: "long", label: "3 – 5 years" },
];

export function MarketplaceClient({
  initialItems,
  initialSource,
  initialParams,
  initialError,
}: {
  initialItems: UnifiedCatalogItem[];
  initialSource: "database" | "mock" | "unavailable";
  initialParams: {
    search?: string;
    category?: string;
    level?: string;
    mode?: string;
    field?: string;
    institution?: string;
    tab?: string;
  };
  initialError?: string;
}) {
  const { compareIds } = useShortlist();
  const { openEnquiry } = useEnquiry();

  const [items, setItems] = useState<UnifiedCatalogItem[]>(initialItems);
  const [sourceState, setSourceState] = useState(initialSource);
  const [loadingRetry, setLoadingRetry] = useState(false);

  // Filter states
  const [search, setSearch] = useState(initialParams.search || "");
  const [activeCategory, setActiveCategory] = useState<string>(
    initialParams.level || initialParams.mode || initialParams.category || "all",
  );
  const [kindFilter, setKindFilter] = useState<"all" | "program" | "course">("all");
  const [levelFilter, setLevelFilter] = useState<string>(initialParams.level || "all");
  const [modeFilter, setModeFilter] = useState<string>(initialParams.mode || "all");
  const [fieldFilter, setFieldFilter] = useState<string>(initialParams.field || "all");
  const [institutionFilter, setInstitutionFilter] = useState<string>(
    initialParams.institution || "all",
  );
  const [budgetId, setBudgetId] = useState<string>("any");
  const [durationFilter, setDurationFilter] = useState<string>("any");
  const [sortBy, setSortBy] = useState<
    "recommended" | "popular" | "lowest_fee" | "highest_fee" | "shortest"
  >("recommended");
  const [page, setPage] = useState(1);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Personalised Skill Gap Matcher bar state
  const [showMatcher, setShowMatcher] = useState(initialParams.tab === "recommendations");
  const [targetRole, setTargetRole] = useState("AI Engineer");
  const [currentSkills, setCurrentSkills] = useState("Python, SQL");
  const [monthlyBudget, setMonthlyBudget] = useState("15000");
  const [matcherLoading, setMatcherLoading] = useState(false);
  const [matcherResults, setMatcherResults] = useState<
    Array<{
      course_id: string;
      course_title: string;
      provider: string;
      price_inr: number;
      match_score: number;
      skill_gap_addressed: string[];
      projected_salary_uplift_inr: number;
    }>
  >([]);

  const uniqueInstitutions = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of items) {
      map.set(item.institution, item.institution);
    }
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b));
  }, [items]);

  const uniqueDomains = useMemo(() => {
    const set = new Set<string>();
    for (const item of items) {
      if (item.category) set.add(item.category);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [items]);

  const handleCategoryShortcut = (catId: string) => {
    setActiveCategory(catId);
    setPage(1);
    if (catId === "all") {
      setLevelFilter("all");
      setModeFilter("all");
      return;
    }
    if (catId === "online") {
      setModeFilter("online");
      setLevelFilter("all");
      return;
    }
    setModeFilter("all");
    setLevelFilter(catId);
  };

  const resetAllFilters = () => {
    setSearch("");
    setActiveCategory("all");
    setKindFilter("all");
    setLevelFilter("all");
    setModeFilter("all");
    setFieldFilter("all");
    setInstitutionFilter("all");
    setBudgetId("any");
    setDurationFilter("any");
    setSortBy("recommended");
    setPage(1);
  };

  const retryLoad = async () => {
    setLoadingRetry(true);
    try {
      const resp = await fetch("/api/catalog");
      if (resp.ok) {
        const data = await resp.json();
        setItems(data.items || []);
        setSourceState(data._source || "database");
      }
    } finally {
      setLoadingRetry(false);
    }
  };

  const runSkillMatcher = async (e: React.FormEvent) => {
    e.preventDefault();
    setMatcherLoading(true);
    try {
      const resp = await fetch("/api/v2/marketplace/recommended", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          target_role: targetRole,
          student_skills: currentSkills
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          monthly_budget_inr: Number(monthlyBudget) || 15000,
        }),
      });
      if (resp.ok) {
        const data = await resp.json();
        setMatcherResults(data.matched_courses || []);
      }
    } finally {
      setMatcherLoading(false);
    }
  };

  const filteredItems = useMemo(() => {
    const budgetObj = BUDGET_PRESETS.find((b) => b.id === budgetId);
    const maxBudget = budgetObj?.max ?? null;

    let res = items.filter((item) => {
      if (kindFilter !== "all" && item.kind !== kindFilter) return false;
      if (levelFilter !== "all" && item.level.toLowerCase() !== levelFilter.toLowerCase()) {
        return false;
      }
      if (modeFilter !== "all" && !item.mode.toLowerCase().includes(modeFilter.toLowerCase())) {
        return false;
      }
      if (
        fieldFilter !== "all" &&
        !item.category.toLowerCase().includes(fieldFilter.toLowerCase()) &&
        !item.fieldSlug.toLowerCase().includes(fieldFilter.toLowerCase())
      ) {
        return false;
      }
      if (
        institutionFilter !== "all" &&
        item.institution.toLowerCase() !== institutionFilter.toLowerCase()
      ) {
        return false;
      }
      if (maxBudget !== null) {
        if (item.totalFeeInr === null || item.totalFeeInr > maxBudget) return false;
      }
      if (durationFilter === "short" && item.durationMonths > 3) return false;
      if (durationFilter === "medium" && (item.durationMonths <= 3 || item.durationMonths > 24)) {
        return false;
      }
      if (durationFilter === "long" && item.durationMonths <= 24) return false;

      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hay = `${item.title} ${item.institution} ${item.category} ${item.location || ""} ${item.specialisations.join(" ")} ${item.careerPaths.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });

    res = [...res].sort((a, b) => {
      if (sortBy === "lowest_fee") {
        if (a.totalFeeInr === null && b.totalFeeInr === null) return 0;
        if (a.totalFeeInr === null) return 1;
        if (b.totalFeeInr === null) return -1;
        return a.totalFeeInr - b.totalFeeInr;
      }
      if (sortBy === "highest_fee") {
        if (a.totalFeeInr === null && b.totalFeeInr === null) return 0;
        if (a.totalFeeInr === null) return 1;
        if (b.totalFeeInr === null) return -1;
        return b.totalFeeInr - a.totalFeeInr;
      }
      if (sortBy === "shortest") return a.durationMonths - b.durationMonths;
      if (sortBy === "popular") {
        if (a.nirfRank != null && b.nirfRank != null) return a.nirfRank - b.nirfRank;
        if (a.nirfRank != null) return -1;
        if (b.nirfRank != null) return 1;
        return (b.aiResilienceScore ?? 0) - (a.aiResilienceScore ?? 0);
      }
      return (b.compositeScore ?? b.aiResilienceScore ?? 0) - (a.compositeScore ?? a.aiResilienceScore ?? 0);
    });

    return res;
  }, [
    items,
    kindFilter,
    levelFilter,
    modeFilter,
    fieldFilter,
    institutionFilter,
    budgetId,
    durationFilter,
    search,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedItems = filteredItems.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const FilterControls = () => (
    <div className="space-y-5 text-xs">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold t-text">Filters</h2>
        <button
          type="button"
          onClick={resetAllFilters}
          className="font-semibold t-accent hover:underline"
        >
          Reset all
        </button>
      </div>

      {/* Format Type */}
      <div>
        <label className="form-label">Programme Format</label>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { id: "all", label: "All" },
            { id: "program", label: "Degrees" },
            { id: "course", label: "Courses" },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setKindFilter(opt.id as "all" | "program" | "course");
                setPage(1);
              }}
              className={`rounded-lg border px-2.5 py-2 font-semibold transition-colors ${
                kindFilter === opt.id
                  ? "border-[var(--accent)] bg-[var(--accent-dim)] t-accent"
                  : "border-[var(--border)] bg-[var(--bg-surface)] t-muted hover:t-text"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Level */}
      <div>
        <label htmlFor="flt-level" className="form-label">
          Level
        </label>
        <select
          id="flt-level"
          value={levelFilter}
          onChange={(e) => {
            setLevelFilter(e.target.value);
            setPage(1);
          }}
          className="form-input text-xs"
        >
          <option value="all">All Levels</option>
          <option value="UG">Undergraduate (UG)</option>
          <option value="PG">Postgraduate (PG)</option>
          <option value="Certification">Professional Certification</option>
          <option value="Short-Term">Short-Term Course</option>
          <option value="Exam Prep">Exam Preparation</option>
          <option value="Executive">Executive Education</option>
        </select>
      </div>

      {/* Mode */}
      <div>
        <label htmlFor="flt-mode" className="form-label">
          Learning Mode
        </label>
        <select
          id="flt-mode"
          value={modeFilter}
          onChange={(e) => {
            setModeFilter(e.target.value);
            setPage(1);
          }}
          className="form-input text-xs"
        >
          <option value="all">Online & On-Campus</option>
          <option value="online">Online / Self-Paced</option>
          <option value="on-campus">On-Campus</option>
        </select>
      </div>

      {/* Career Domain */}
      <div>
        <label htmlFor="flt-domain" className="form-label">
          Domain / Category
        </label>
        <select
          id="flt-domain"
          value={fieldFilter}
          onChange={(e) => {
            setFieldFilter(e.target.value);
            setPage(1);
          }}
          className="form-input text-xs"
        >
          <option value="all">All Domains</option>
          {uniqueDomains.map((dom) => (
            <option key={dom} value={dom}>
              {dom}
            </option>
          ))}
        </select>
      </div>

      {/* Institution / Provider */}
      <div>
        <label htmlFor="flt-inst" className="form-label">
          University or Provider
        </label>
        <select
          id="flt-inst"
          value={institutionFilter}
          onChange={(e) => {
            setInstitutionFilter(e.target.value);
            setPage(1);
          }}
          className="form-input text-xs"
        >
          <option value="all">All Institutions</option>
          {uniqueInstitutions.map((inst) => (
            <option key={inst} value={inst}>
              {inst}
            </option>
          ))}
        </select>
      </div>

      {/* Total Fee */}
      <div>
        <label htmlFor="flt-budget" className="form-label">
          Total Tuition / Course Fee
        </label>
        <select
          id="flt-budget"
          value={budgetId}
          onChange={(e) => {
            setBudgetId(e.target.value);
            setPage(1);
          }}
          className="form-input text-xs"
        >
          {BUDGET_PRESETS.map((b) => (
            <option key={b.id} value={b.id}>
              {b.label}
            </option>
          ))}
        </select>
      </div>

      {/* Duration */}
      <div>
        <label htmlFor="flt-duration" className="form-label">
          Duration
        </label>
        <select
          id="flt-duration"
          value={durationFilter}
          onChange={(e) => {
            setDurationFilter(e.target.value);
            setPage(1);
          }}
          className="form-input text-xs"
        >
          {DURATION_OPTIONS.map((d) => (
            <option key={d.id} value={d.id}>
              {d.label}
            </option>
          ))}
        </select>
      </div>

      {/* Advisor Help Card */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4 space-y-2.5">
        <p className="font-bold t-text">Need shortlist guidance?</p>
        <p className="t-muted leading-relaxed">
          Speak to an advisor or run the 2-minute Career Finder for tailored suggestions.
        </p>
        <button
          type="button"
          onClick={() =>
            openEnquiry({
              intent: "advisor_callback",
              source: "marketplace_sidebar",
              heading: "Book Free Course & Fee Consultation",
            })
          }
          className="btn-primary w-full justify-center py-2.5 text-xs"
        >
          <PhoneCall size={13} />
          Book Free Consultation
        </button>
      </div>
    </div>
  );

  return (
    <div className="t-bg t-text pb-16">
      {/* Top Marketplace Banner & Search */}
      <section className="border-b border-[var(--border)] bg-[var(--bg-surface)]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <span className="eyebrow">Education Marketplace</span>
              <h1 className="mt-1 text-3xl font-extrabold tracking-tight t-text sm:text-4xl">
                Explore Courses and Programmes
              </h1>
              <p className="mt-2 text-sm leading-relaxed t-muted">
                Browse degrees, online programmes, professional certifications and test prep tracks.
                Compare tuition, duration, format and verified outcomes in one place.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  openEnquiry({
                    intent: "advisor_callback",
                    source: "marketplace_header_green",
                    heading: "Book Free 1-on-1 Consultation",
                  })
                }
                className="btn-accent text-xs px-4 py-2.5"
              >
                <PhoneCall size={13} />
                Book Free Consultation
              </button>
              <Link href="/onboard" className="btn-primary text-xs px-4 py-2.5">
                <Sparkles size={13} />
                Get Your 2-Min Report
              </Link>
              <button
                type="button"
                onClick={() => setShowMatcher((v) => !v)}
                className="btn-secondary text-xs px-4 py-2.5"
              >
                {showMatcher ? "Hide Skill Matcher" : "Skill & Budget Matcher"}
              </button>
            </div>
          </div>

          {/* Large Search Bar */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1 flex items-center rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 shadow-sm">
              <Search size={18} className="shrink-0 t-faint" aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by course, university, skill (e.g. MBA, Python, Cloud, IIT)..."
                aria-label="Search courses and programmes"
                className="w-full bg-transparent px-3 py-3 text-sm t-text placeholder:t-faint focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setPage(1);
                  }}
                  aria-label="Clear search"
                  className="p-1 t-muted hover:t-text"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden btn-secondary px-4 py-3 text-xs justify-center"
            >
              <SlidersHorizontal size={15} />
              Filters
            </button>
          </div>

          {/* Featured Categories */}
          <div className="flex flex-wrap gap-2">
            {FEATURED_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryShortcut(cat.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors border ${
                  activeCategory === cat.id
                    ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                    : "border-[var(--border)] bg-[var(--bg-elevated)] t-text hover:border-[var(--accent)]"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Popular Specialisations */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold t-faint">Specialisations:</span>
            {POPULAR_SPECIALISATIONS.map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => {
                  setSearch(sp);
                  setPage(1);
                }}
                className="rounded-md bg-[var(--bg-chip)] px-2.5 py-1 font-medium t-muted hover:t-text transition-colors"
              >
                {sp}
              </button>
            ))}
          </div>

          {/* Optional Personalised Skill Gap Matcher Panel */}
          {showMatcher && (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 shadow-md space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold t-text">
                    Match Courses to Your Target Role & Monthly Budget
                  </h2>
                  <p className="text-xs t-muted">
                    Powered by VividhEdu&apos;s skill-gap matcher — identify courses covering skills you do not yet have.
                  </p>
                </div>
              </div>

              <form onSubmit={runSkillMatcher} className="grid gap-3 sm:grid-cols-4">
                <div>
                  <label htmlFor="m-role" className="form-label">Target Role</label>
                  <input
                    id="m-role"
                    type="text"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    placeholder="e.g. AI Engineer"
                    className="form-input text-xs"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="m-skills" className="form-label">Current Skills (comma separated)</label>
                  <input
                    id="m-skills"
                    type="text"
                    value={currentSkills}
                    onChange={(e) => setCurrentSkills(e.target.value)}
                    placeholder="Python, SQL, Excel"
                    className="form-input text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="m-budget" className="form-label">Course Budget (₹ INR)</label>
                  <div className="flex gap-2">
                    <input
                      id="m-budget"
                      type="number"
                      min={1000}
                      value={monthlyBudget}
                      onChange={(e) => setMonthlyBudget(e.target.value)}
                      className="form-input text-xs"
                    />
                    <button
                      type="submit"
                      disabled={matcherLoading}
                      className="btn-primary px-4 py-2 text-xs shrink-0"
                    >
                      {matcherLoading ? "..." : "Match"}
                    </button>
                  </div>
                </div>
              </form>

              {matcherResults.length > 0 && (
                <div className="grid gap-3 md:grid-cols-3 pt-2">
                  {matcherResults.slice(0, 3).map((m) => (
                    <div
                      key={m.course_id}
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4 flex flex-col justify-between gap-2"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold t-accent">
                            {Math.round(m.match_score * 100)}% Profile Match
                          </span>
                          <span className="text-xs font-bold t-text">
                            ₹{m.price_inr.toLocaleString("en-IN")}
                          </span>
                        </div>
                        <Link
                          href={`/courses/${encodeURIComponent(m.course_id)}`}
                          className="mt-1 block text-xs font-bold t-text hover:underline"
                        >
                          {m.course_title}
                        </Link>
                        <p className="text-[11px] t-muted">{m.provider}</p>
                        {m.skill_gap_addressed.length > 0 && (
                          <p className="mt-2 text-[11px] t-muted">
                            Adds: <span className="t-text font-medium">{m.skill_gap_addressed.slice(0, 3).join(", ")}</span>
                          </p>
                        )}
                      </div>
                      <Link
                        href={`/courses/${encodeURIComponent(m.course_id)}`}
                        className="text-[11px] font-semibold t-accent hover:underline inline-flex items-center gap-1"
                      >
                        View Course Details <ArrowRight size={11} />
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Main Content: Sidebar + Grid */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block lg:col-span-3">
            <div className="sticky top-20 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5">
              <FilterControls />
            </div>
          </aside>

          {/* Main Catalogue Grid */}
          <div className="lg:col-span-9 space-y-5">
            {/* Result Count + Sort + Compare Tray */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-3">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="font-bold t-text">
                  {filteredItems.length} {filteredItems.length === 1 ? "course" : "courses"} found
                </span>
                {sourceState === "database" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--green-dim)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--green)]">
                    <CheckCircle2 size={11} />
                    Verified Database
                  </span>
                )}
                {compareIds.length > 0 && (
                  <Link
                    href="/compare"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-dim)] px-3 py-1 text-[11px] font-bold t-accent hover:underline"
                  >
                    <GitCompareArrows size={12} />
                    Compare Selected ({compareIds.length})
                  </Link>
                )}
              </div>

              <div className="flex items-center gap-2 text-xs">
                <label htmlFor="sort-courses" className="t-muted font-medium">
                  Sort by:
                </label>
                <select
                  id="sort-courses"
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value as typeof sortBy);
                    setPage(1);
                  }}
                  className="form-input !w-auto !py-1.5 text-xs"
                >
                  <option value="recommended">Recommended</option>
                  <option value="popular">Popular / Rank</option>
                  <option value="lowest_fee">Lowest Fee</option>
                  <option value="highest_fee">Highest Fee</option>
                  <option value="shortest">Shortest Duration</option>
                </select>
              </div>
            </div>

            {/* Catalogue States */}
            {sourceState === "unavailable" && items.length === 0 ? (
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-10 text-center space-y-3">
                <p className="text-base font-bold t-text">
                  Could not load the course catalogue
                </p>
                <p className="text-xs t-muted max-w-md mx-auto">
                  {initialError ||
                    "Our database connection did not respond in time. Retry or ask an advisor directly."}
                </p>
                <div className="flex justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={retryLoad}
                    disabled={loadingRetry}
                    className="btn-primary text-xs px-5 py-2.5"
                  >
                    <RefreshCw size={14} className={loadingRetry ? "animate-spin" : ""} />
                    {loadingRetry ? "Retrying..." : "Retry Loading Catalogue"}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      openEnquiry({
                        intent: "advisor_callback",
                        source: "marketplace_unavailable",
                      })
                    }
                    className="btn-secondary text-xs px-5 py-2.5"
                  >
                    Talk to an Advisor
                  </button>
                </div>
              </div>
            ) : paginatedItems.length === 0 ? (
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-10 text-center space-y-3">
                <p className="text-base font-bold t-text">No courses match these filters</p>
                <p className="text-xs t-muted max-w-md mx-auto">
                  Try widening your budget range, clearing the search query, or checking both online and campus options.
                </p>
                <div className="flex justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="btn-primary text-xs px-5 py-2.5"
                  >
                    Reset All Filters
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      openEnquiry({
                        courseName: search || undefined,
                        intent: "course_enquiry",
                        source: "marketplace_empty_search",
                      })
                    }
                    className="btn-secondary text-xs px-5 py-2.5"
                  >
                    Request Custom Course Options
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {paginatedItems.map((item) => (
                    <CourseListingCard key={item.id} item={item} sourceTag="marketplace_grid" />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between border-t border-[var(--border)] pt-6 text-xs">
                    <span className="t-muted">
                      Page <strong className="t-text">{safePage}</strong> of{" "}
                      <strong className="t-text">{totalPages}</strong>
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={safePage <= 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        className="btn-secondary px-4 py-2 text-xs disabled:opacity-40"
                      >
                        Previous
                      </button>
                      <button
                        type="button"
                        disabled={safePage >= totalPages}
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        className="btn-secondary px-4 py-2 text-xs disabled:opacity-40"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Course filters"
        >
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="relative z-10 h-full w-full max-w-sm overflow-y-auto bg-[var(--bg-elevated)] p-6 shadow-2xl pb-24">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3 mb-4">
              <span className="text-sm font-bold t-text">Filter Courses</span>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                aria-label="Close filters"
                className="p-1 t-muted"
              >
                <X size={18} />
              </button>
            </div>
            <FilterControls />
            <div className="mt-6 pt-4 border-t border-[var(--border)]">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="btn-primary w-full justify-center py-3 text-xs font-semibold"
              >
                Show {filteredItems.length} Courses
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
