"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Award,
  BadgeCheck,
  BookOpen,
  Briefcase,
  Building2,
  Calculator,
  CheckCircle2,
  ChevronDown,
  Clock,
  Compass,
  CreditCard,
  FileCheck2,
  GitCompareArrows,
  Globe2,
  GraduationCap,
  Headphones,
  HelpCircle,
  Laptop,
  Layers,
  LayoutDashboard,
  MapPin,
  PhoneCall,
  RefreshCw,
  Rocket,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserCheck,
  Wallet,
} from "lucide-react";
import type { UnifiedCatalogItem, UniversityProfile } from "@/lib/catalog";
import { useAuth } from "@/lib/auth-context";
import { CourseListingCard } from "./CourseListingCard";
import { UniversityCard } from "./UniversityCard";
import { UniversityEmblem, resolveInstitutionLogo } from "./UniversityEmblem";
import { useEnquiry } from "./EnquiryContext";

const HERO_QUICK_LINKS = [
  { label: "MBA", href: "/marketplace?category=management&search=MBA" },
  { label: "Engineering", href: "/marketplace?field=engineering" },
  { label: "Computer Science", href: "/marketplace?field=engineering-cs" },
  { label: "Data Science", href: "/marketplace?search=Data" },
  { label: "Management", href: "/marketplace?category=management" },
  { label: "Finance", href: "/marketplace?field=finance" },
  { label: "AI & ML", href: "/marketplace?search=AI" },
  { label: "UG Degrees", href: "/marketplace?level=UG" },
];

const BROWSE_CATEGORIES = [
  {
    title: "After Class 10",
    subtitle: "Early stream clarity, JEE/NEET foundations & skill tracks",
    href: "/marketplace?category=Exam%20Prep",
    icon: Compass,
    tag: "Foundation",
  },
  {
    title: "After Class 12",
    subtitle: "Undergraduate admissions & nationwide university options",
    href: "/marketplace?level=UG",
    icon: GraduationCap,
    tag: "Class 12+",
  },
  {
    title: "Undergraduate",
    subtitle: "B.Tech, B.Des, B.Com, Integrated Law & Honours degrees",
    href: "/marketplace?level=UG",
    icon: BookOpen,
    tag: "UG Degrees",
  },
  {
    title: "Postgraduate",
    subtitle: "MBA, M.Tech, M.S & specialisations built for ROI",
    href: "/marketplace?level=PG",
    icon: Award,
    tag: "PG Degrees",
  },
  {
    title: "Online Degrees",
    subtitle: "Flexible digital programmes from top universities",
    href: "/marketplace?mode=online",
    icon: Laptop,
    tag: "Flexible",
  },
  {
    title: "Professional Courses",
    subtitle: "Job-ready tracks in Cloud, Software, Finance & Analytics",
    href: "/marketplace?category=Technical%20Upskilling",
    icon: Briefcase,
    tag: "Career Boost",
  },
  {
    title: "Executive Education",
    subtitle: "Management & AI leadership built for working professionals",
    href: "/marketplace?category=executive",
    icon: TrendingUp,
    tag: "Executive",
  },
  {
    title: "Certifications & Skills",
    subtitle: "Focused industry certifications to close high-value skill gaps",
    href: "/marketplace?category=Certification",
    icon: Layers,
    tag: "Skill Up",
  },
];

const DECISION_TOOL_SPOTS = [
  {
    title: "ROI Calculator",
    description: "Calculate tuition payback period, debt serviceability, and 10-year salary growth.",
    href: "/analyze",
    icon: Calculator,
    ctaLabel: "Calculate ROI",
  },
  {
    title: "Compare Courses",
    description: "Compare verified fees, syllabus depth, duration, and outcomes side by side.",
    href: "/compare",
    icon: GitCompareArrows,
    ctaLabel: "Open Comparison",
  },
  {
    title: "2-Min Career Finder",
    description: "Discover matching degrees & streams aligned to your scores, budget, and interests.",
    href: "/onboard",
    icon: Compass,
    ctaLabel: "Get 2-Min Report",
  },
  {
    title: "Uni Verification",
    description: "Check entrance exam cutoffs, admission odds, and verified institutional approvals.",
    href: "/admissions",
    icon: BadgeCheck,
    ctaLabel: "Verify Admissions",
  },
  {
    title: "Education Loan EMI",
    description: "Model monthly EMI payments, interest burden, and safe borrowing limits.",
    href: "/compare#loan-calculator",
    icon: Wallet,
    ctaLabel: "Estimate EMI",
  },
  {
    title: "AI Career Resilience",
    description: "Check how automation could reshape roles across your shortlisted degree paths.",
    href: "/job-security",
    icon: ShieldCheck,
    ctaLabel: "Check Resilience",
  },
  {
    title: "Study Abroad ROI",
    description: "Compare global degree tuition, post-study work visas, and living costs.",
    href: "/global",
    icon: Globe2,
    ctaLabel: "Explore Global ROI",
  },
  {
    title: "Student Workspace",
    description: "Access your saved courses, comparisons, roadmap tasks, and personalised shortlist.",
    href: "/workspace",
    icon: LayoutDashboard,
    ctaLabel: "Open Workspace",
  },
];

const CAREER_GOALS = [
  {
    prompt: "I want to become a Data Analyst",
    domain: "Data, BI & Analytics",
    href: "/careers?goal=data",
    icon: Layers,
  },
  {
    prompt: "I want to enter Finance",
    domain: "Investment Banking, FP&A & CFA",
    href: "/careers?goal=finance",
    icon: Wallet,
  },
  {
    prompt: "I want to become a Software Engineer",
    domain: "Full-Stack, Cloud & Systems",
    href: "/careers?goal=software",
    icon: Laptop,
  },
  {
    prompt: "I want to build a career in Management",
    domain: "Strategy, Product & Operations",
    href: "/careers?goal=management",
    icon: Briefcase,
  },
  {
    prompt: "I want to work in AI",
    domain: "Machine Learning, LLMs & MLOps",
    href: "/careers?goal=ai",
    icon: Sparkles,
  },
  {
    prompt: "I want to start my own business",
    domain: "Founders, Venture & Digital Growth",
    href: "/careers?goal=entrepreneurship",
    icon: Rocket,
  },
];

const WHY_TRUST_BENEFITS = [
  {
    title: "Free Expert Counselling",
    description: "Speak with unbiased education advisors who help narrow options by eligibility and career goals.",
    icon: Headphones,
  },
  {
    title: "Multiple University Options",
    description: "Compare fees, recognition, and specialisations across institutions in one transparent marketplace.",
    icon: Building2,
  },
  {
    title: "Career-Based Guidance",
    description: "Programmes matched cleanly to your academic profile and target industry — never pushed blindly.",
    icon: Compass,
  },
  {
    title: "Fee & EMI Clarity",
    description: "Upfront visibility into total tuition, living costs, and monthly loan EMIs before you apply.",
    icon: CreditCard,
  },
  {
    title: "Admission & Documentation Support",
    description: "Guided assistance with eligibility checks, application forms, and official admission timelines.",
    icon: FileCheck2,
  },
  {
    title: "Career Resilience Insights",
    description: "Back every decision with clear skill-gap matching and career longevity benchmarks.",
    icon: ShieldCheck,
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    num: "01",
    title: "Discover",
    description: "Browse curated degrees, certifications, and university directories with verified baseline metrics.",
  },
  {
    num: "02",
    title: "Compare",
    description: "Put up to 4 programmes side by side across total fee, duration, EMI, and specialisations.",
  },
  {
    num: "03",
    title: "Get Your 2-Min Report",
    description: "Answer quick questions in Career Finder to unlock tailored courses and admission odds.",
  },
  {
    num: "04",
    title: "Take the Next Step",
    description: "Book a free consultation, request official brochures, and proceed toward admission confidently.",
  },
];

const HOMEPAGE_FAQS = [
  {
    q: "Can I browse courses and use the comparison tools without creating an account?",
    a: "Yes. Every public course catalogue, university directory, ROI tool, and loan calculator works immediately without requiring signup. Signing in is optional and lets you save shortlists across sessions.",
  },
  {
    q: "Are the consultation call and 2-Minute Report actually free?",
    a: "Yes. Getting your 2-Minute Personalized Report and speaking with a VividhEdu education advisor are 100% free with zero obligation.",
  },
  {
    q: "How does VividhEdu handle fees, rankings, and placement data?",
    a: "All metrics come from published institutional registries such as NIRF and verified provider disclosures. Where a field is unverified, we show 'Not verified' or 'Fee on enquiry' instead of inventing numbers.",
  },
  {
    q: "What happens after I submit 'Book Free Consultation' or 'Enquire Now'?",
    a: "Your request goes directly into our advisor follow-up queue so you receive verified fee sheets, intake schedules, and impartial shortlist help. No payment happens during enquiry.",
  },
];

function fmtCompactFee(inr: number | null): string {
  if (inr === null || !Number.isFinite(inr)) return "Fee on enquiry";
  if (inr === 0) return "Free";
  if (inr >= 100000) return `₹${(inr / 100000).toFixed(1)}L total`;
  return `₹${Math.round(inr).toLocaleString("en-IN")}`;
}

export function HomepageClient({
  initialItems,
  initialUniversities,
  catalogSource,
  initialError,
}: {
  initialItems: UnifiedCatalogItem[];
  initialUniversities: UniversityProfile[];
  catalogSource: "database" | "mock" | "unavailable";
  initialError?: string;
}) {
  const router = useRouter();
  const { user } = useAuth();
  const { openEnquiry } = useEnquiry();

  const [heroSearch, setHeroSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState<"all" | "program" | "course">("all");
  const [faqOpen, setFaqOpen] = useState<number | null>(0);

  const [items, setItems] = useState<UnifiedCatalogItem[]>(initialItems);
  const [universities, setUniversities] = useState<UniversityProfile[]>(initialUniversities);
  const [sourceState, setSourceState] = useState(catalogSource);
  const [retrying, setRetrying] = useState(false);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = heroSearch.trim();
    router.push(q ? `/marketplace?search=${encodeURIComponent(q)}` : "/marketplace");
  };

  const retryLoadCatalog = async () => {
    setRetrying(true);
    try {
      const resp = await fetch("/api/catalog");
      if (resp.ok) {
        const data = await resp.json();
        setItems(data.items || []);
        setUniversities(data.universities || []);
        setSourceState(data._source || "database");
      }
    } finally {
      setRetrying(false);
    }
  };

  const filteredFeatured = items.filter((item) => {
    if (courseFilter === "program") return item.kind === "program";
    if (courseFilter === "course") return item.kind === "course";
    return true;
  });

  const heroSpotlightCourses = items.slice(0, 4);
  const showcaseCourses = filteredFeatured.slice(0, 8);
  const featuredCampusCards = universities.slice(0, 4);
  const logoGridUniversities = universities
    .filter((u) => resolveInstitutionLogo(u.id, u.fullName) !== null)
    .slice(0, 10);

  return (
    <div className="t-bg t-text">
      {/* ── SECTION 1: HERO (OG Editorial Precision) ────────────────────── */}
      <section className="relative overflow-hidden border-b border-[var(--border)] bg-[var(--bg)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: "var(--hero-glow)" }}
        />
        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            {/* Left Copy, Search & Conversion CTAs */}
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-semibold t-text">
                  <GraduationCap size={13} className="t-accent" aria-hidden="true" />
                  India&apos;s Unbiased Education Marketplace
                </span>
                {user && (
                  <Link
                    href="/workspace"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-dim)] px-3 py-1 text-xs font-semibold t-accent hover:underline"
                  >
                    <LayoutDashboard size={12} aria-hidden="true" />
                    Go to My Workspace
                  </Link>
                )}
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight t-text sm:text-5xl lg:text-[52px] leading-[1.08]">
                Find the right course.{" "}
                <span className="t-accent">Build the future you want.</span>
              </h1>

              <p className="max-w-2xl text-base leading-relaxed t-muted sm:text-[17px]">
                Compare verified fees, official university rankings, duration, and career outcomes across{" "}
                <span className="font-semibold t-text">{universities.length || 37}+ institutions</span> and{" "}
                <span className="font-semibold t-text">{items.length || 50}+ programmes</span> — get personalised guidance before you apply.
              </p>

              {/* Prominent Search Input */}
              <form
                onSubmit={handleHeroSearch}
                role="search"
                aria-label="Search courses and universities"
                className="flex flex-col gap-2 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-2 shadow-sm sm:flex-row sm:items-center focus-within:border-[var(--border-focus)] transition-colors"
              >
                <div className="relative flex-1 flex items-center">
                  <Search
                    size={17}
                    className="pointer-events-none absolute left-3.5 t-faint"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    placeholder="Search MBA, B.Tech, Data Science, IIT, IIM or certifications..."
                    className="w-full rounded-xl bg-transparent py-2.5 pl-10 pr-3 text-sm t-text placeholder:t-faint focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="btn-primary shrink-0 px-6 py-3 text-sm"
                >
                  Explore Courses
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              </form>

              {/* Primary & Secondary Conversion Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    openEnquiry({
                      intent: "advisor_callback",
                      source: "homepage_hero_consult",
                      heading: "Book Your Free 1-on-1 Consultation",
                      subheading:
                        "Discuss course fit, verified university fees, and admission timelines with our advisor team.",
                    })
                  }
                  className="btn-accent px-6 py-3 text-sm"
                >
                  <PhoneCall size={15} aria-hidden="true" />
                  Book Free Consultation
                </button>

                <Link
                  href="/onboard"
                  className="btn-secondary px-6 py-3 text-sm font-semibold"
                >
                  <Sparkles size={15} className="t-accent" aria-hidden="true" />
                  Get Your 2-Min Report
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>

              {/* Contextual Quick Links */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-xs font-semibold t-faint mr-1">Popular:</span>
                {HERO_QUICK_LINKS.map((q) => (
                  <Link
                    key={q.label}
                    href={q.href}
                    className="rounded-full border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium t-muted hover:border-[var(--accent)] hover:t-accent transition-colors"
                  >
                    {q.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Right Clean Live Directory Preview Panel (Zero AI imagery) */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 sm:p-6 shadow-md space-y-4">
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3.5">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider t-accent">
                      Live Catalogue Preview
                    </span>
                    <h2 className="text-base font-bold t-text mt-0.5">
                      Verified Programmes &amp; Fees
                    </h2>
                  </div>
                  <Link
                    href="/marketplace"
                    className="text-xs font-semibold t-accent hover:underline shrink-0"
                  >
                    View All →
                  </Link>
                </div>

                {/* Live Clickable Shortlist Rows */}
                <div className="space-y-2.5">
                  {heroSpotlightCourses.length > 0 ? (
                    heroSpotlightCourses.map((c) => (
                      <Link
                        key={c.id}
                        href={`/courses/${encodeURIComponent(c.slug)}`}
                        className="group flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 hover:border-[var(--border-focus)] transition-all"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <UniversityEmblem id={c.institutionId} name={c.institution} size="sm" />
                          <div className="min-w-0">
                            <p className="text-xs font-bold t-text group-hover:t-accent transition-colors truncate">
                              {c.shortTitle}
                            </p>
                            <p className="text-[11px] t-muted truncate">
                              {c.institution} · {c.mode}
                            </p>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="block text-xs font-bold t-text">
                            {fmtCompactFee(c.totalFeeInr)}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[10.5px] t-faint">
                            <Clock size={10} />
                            {c.durationLabel}
                          </span>
                        </div>
                      </Link>
                    ))
                  ) : (
                    <p className="text-xs t-muted py-4 text-center">
                      Explore programmes and universities in the full marketplace.
                    </p>
                  )}
                </div>

                {/* Direct Tool Hooks inside Preview Panel */}
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <Link
                    href="/compare"
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2 text-center hover:border-[var(--accent)] transition-colors"
                  >
                    <p className="text-xs font-bold t-text">Compare</p>
                    <p className="text-[10px] t-muted">Side-by-side</p>
                  </Link>
                  <Link
                    href="/compare#loan-calculator"
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2 text-center hover:border-[var(--accent)] transition-colors"
                  >
                    <p className="text-xs font-bold t-text">Loan EMI</p>
                    <p className="text-[10px] t-muted">Plan budget</p>
                  </Link>
                  <Link
                    href="/onboard"
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2 text-center hover:border-[var(--accent)] transition-colors"
                  >
                    <p className="text-xs font-bold t-accent">2-Min Fit</p>
                    <p className="text-[10px] t-muted">Free Report</p>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── SECTION 2: TRUST STRIP & 2-MIN REPORT CALLOUT (OG Surface) ── */}
      <section className="border-b border-[var(--border)] bg-[var(--bg-surface)] py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Genuine Verified Marketplace Pillars */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="flex items-center gap-3.5 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] px-5 py-4 shadow-2xs">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-surface)] border border-[var(--border)] t-accent">
                <Award size={19} />
              </div>
              <div>
                <p className="text-sm sm:text-base font-bold t-text">
                  {items.length > 0 ? `${items.length}+ Verified Offerings` : "Curated Catalogue"}
                </p>
                <p className="text-xs t-muted">Degrees, certifications &amp; online tracks</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] px-5 py-4 shadow-2xs">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-surface)] border border-[var(--border)] t-text">
                <Building2 size={19} />
              </div>
              <div>
                <p className="text-sm sm:text-base font-bold t-text">
                  {universities.length > 0 ? `${universities.length}+ Institutions` : "Verified Institutions"}
                </p>
                <p className="text-xs t-muted">Indexed NIRF rankings &amp; official disclosures</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] px-5 py-4 shadow-2xs">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--green)]">
                <UserCheck size={19} />
              </div>
              <div>
                <p className="text-sm sm:text-base font-bold t-text">
                  Free Expert Consultation
                </p>
                <p className="text-xs t-muted">Impartial shortlisting · Zero spam guarantee</p>
              </div>
            </div>
          </div>

          {/* 2-Min Report Feature Banner */}
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 sm:p-8 shadow-sm">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl space-y-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-dim)] px-3 py-1 text-[11px] font-bold uppercase tracking-wider t-accent">
                  <Sparkles size={12} />
                  2 Min Assessment · Free &amp; Instant Report
                </span>
                <h2 className="text-2xl font-extrabold tracking-tight t-text sm:text-3xl leading-snug">
                  Not sure which career or degree fits you?{" "}
                  <span className="t-accent">Get Your 2-Min Report</span>
                </h2>
                <p className="text-sm leading-relaxed t-muted">
                  Answer quick questions about your academic background, target salary goals, and budget to receive your personalised degree shortlist, ROI summary, and admission roadmap.
                </p>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs font-medium t-text">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 size={14} className="text-[var(--green)]" /> 10+ Career Domains Mapped
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 size={14} className="text-[var(--green)]" /> Verified Fee &amp; Accreditation Check
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 size={14} className="text-[var(--green)]" /> Instant ROI &amp; EMI Clarity
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
                <Link
                  href="/onboard"
                  className="btn-accent px-7 py-3.5 text-sm shadow-sm"
                >
                  <Sparkles size={15} />
                  Get Your 2-Min Report
                  <ArrowRight size={15} />
                </Link>
                <button
                  type="button"
                  onClick={() =>
                    openEnquiry({
                      intent: "advisor_callback",
                      source: "homepage_2min_banner_consult",
                      heading: "Book Free 1-on-1 Consultation",
                    })
                  }
                  className="btn-secondary px-6 py-2.5 text-xs font-semibold justify-center"
                >
                  <PhoneCall size={13} />
                  Book Free Consultation
                </button>
              </div>
            </div>
          </div>

          {/* Browse by Academic Stage / Category Grid */}
          <div className="space-y-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="eyebrow">Browse By Category</span>
                <h2 className="mt-1 text-xl font-extrabold tracking-tight t-text sm:text-2xl">
                  Explore programmes for every stage of your journey
                </h2>
              </div>
              <Link
                href="/marketplace"
                className="inline-flex items-center gap-1 text-xs font-bold t-accent hover:underline"
              >
                Explore All Filters <ArrowRight size={13} />
              </Link>
            </div>

            <div className="grid gap-3.5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
              {BROWSE_CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                return (
                  <Link
                    key={cat.title}
                    href={cat.href}
                    className="spot-tool-card group flex flex-col justify-between p-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] t-text group-hover:t-accent transition-colors">
                          <Icon size={18} aria-hidden="true" />
                        </span>
                        <span className="rounded-full border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-[10px] font-semibold t-muted">
                          {cat.tag}
                        </span>
                      </div>
                      <h3 className="mt-3 text-[15px] font-bold t-text group-hover:t-accent transition-colors">
                        {cat.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed t-muted">
                        {cat.subtitle}
                      </p>
                    </div>
                    <div className="mt-3 inline-flex items-center gap-1 text-xs font-bold t-accent">
                      Browse Courses
                      <ArrowRight
                        size={12}
                        className="transition-transform group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ── SECTION 3: STUDENT DECISION TOOLS SPOT GRID ─────────────────── */}
      <section className="border-b border-[var(--border)] bg-[var(--bg)] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="mx-auto max-w-2xl text-center space-y-2.5">
            <span className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--bg-surface)] px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider t-accent">
              Student Decision Tools
            </span>
            <h2 className="text-2xl font-extrabold tracking-tight t-text sm:text-4xl">
              Make <span className="t-accent">Informed</span> Decisions
            </h2>
            <p className="text-sm t-muted sm:text-base">
              Click any interactive tool below to calculate degree ROI, compare fees side by side, estimate loan EMIs, or assess admissions readiness.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {DECISION_TOOL_SPOTS.map((tool) => {
              const Icon = tool.icon;
              return (
                <Link
                  key={tool.title}
                  href={tool.href}
                  className="spot-tool-card group flex flex-col justify-between p-5"
                >
                  <div>
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] t-accent transition-transform group-hover:scale-105">
                      <Icon size={20} aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 text-base font-bold t-text group-hover:t-accent transition-colors">
                      {tool.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed t-muted">
                      {tool.description}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs font-bold t-text group-hover:t-accent">
                    <span>{tool.ctaLabel}</span>
                    <ArrowRight
                      size={14}
                      className="transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── SECTION 4: EXPLORE TOP UNIVERSITIES & INSTITUTION DIRECTORY ─── */}
      <section className="border-b border-[var(--border)] bg-[var(--bg-surface)] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="eyebrow">University Directory</span>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight t-text sm:text-3xl">
                Explore Universities &amp; Institutions
              </h2>
              <p className="mt-1 text-sm t-muted">
                Browse NIRF rankings, NAAC accreditations where verified, programme offerings, and cost ranges.
              </p>
            </div>
            <Link href="/universities" className="btn-primary px-5 py-2.5 text-xs shrink-0">
              All {universities.length > 0 ? universities.length : "Verified"} Universities
              <ArrowRight size={14} />
            </Link>
          </div>

          {featuredCampusCards.length > 0 && (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredCampusCards.map((uni) => (
                <UniversityCard key={uni.id} uni={uni} />
              ))}
            </div>
          )}

          {/* Clean 5-Col Official Institution Logo Directory Grid */}
          {logoGridUniversities.length > 0 && (
            <div className="space-y-6 pt-2">
              <div className="grid gap-3.5 grid-cols-2 sm:grid-cols-3 md:grid-cols-5">
                {logoGridUniversities.map((uni) => (
                  <Link
                    key={uni.id}
                    href={`/universities/${encodeURIComponent(uni.id)}`}
                    className="spot-tool-card group flex flex-col items-center justify-between p-4 text-center"
                  >
                    <UniversityEmblem
                      id={uni.id}
                      name={uni.fullName}
                      variant="showcase"
                    />
                    <span className="mt-3 inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-[10.5px] font-semibold t-muted">
                      {uni.programCount} {uni.programCount === 1 ? "Programme" : "Programmes"}
                    </span>
                    <h3 className="mt-2 text-xs font-bold t-text group-hover:t-accent transition-colors line-clamp-2 break-words">
                      {uni.fullName}
                    </h3>
                    <p className="mt-1 inline-flex items-center gap-1 text-[11px] t-muted">
                      <MapPin size={11} className="t-accent shrink-0" />
                      {uni.city || "India"}
                    </p>
                  </Link>
                ))}
              </div>

              <div className="flex justify-center">
                <Link
                  href="/universities"
                  className="btn-primary px-7 py-3.5 text-xs sm:text-sm font-bold tracking-wide"
                >
                  Explore All {universities.length}+ Universities
                  <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── SECTION 5: TRENDING & FEATURED COURSES ──────────────────────── */}
      <section className="border-b border-[var(--border)] bg-[var(--bg)] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="eyebrow">Course Marketplace</span>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight t-text sm:text-3xl">
                Trending &amp; Featured Programmes
              </h2>
              <p className="mt-1 text-sm t-muted">
                Compare fees, formats, durations and specialisations — or enquire directly for brochure and admissions help.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: "all", label: "All Offerings" },
                  { id: "program", label: "Degrees & Colleges" },
                  { id: "course", label: "Online & Skill Courses" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCourseFilter(tab.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    courseFilter === tab.id
                      ? "bg-[var(--text-primary)] text-[var(--bg)]"
                      : "border border-[var(--border)] bg-[var(--bg-surface)] t-muted hover:t-text"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
              <Link href="/marketplace" className="btn-secondary px-4 py-1.5 text-xs font-semibold">
                View All Courses →
              </Link>
            </div>
          </div>

          {sourceState === "unavailable" || showcaseCourses.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-8 text-center space-y-3">
              <p className="text-base font-bold t-text">
                {initialError || "Course catalogue is temporarily unavailable"}
              </p>
              <p className="text-xs t-muted max-w-md mx-auto">
                Click retry below or open the Marketplace explorer.
              </p>
              <div className="flex justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={retryLoadCatalog}
                  disabled={retrying}
                  className="btn-primary px-5 py-2.5 text-xs"
                >
                  <RefreshCw size={13} className={retrying ? "animate-spin" : ""} />
                  {retrying ? "Retrying..." : "Retry Loading"}
                </button>
                <Link href="/marketplace" className="btn-secondary px-5 py-2.5 text-xs">
                  Open Marketplace
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {showcaseCourses.map((course) => (
                <CourseListingCard
                  key={course.id}
                  item={course}
                  sourceTag="homepage_featured_grid"
                  compact
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── SECTION 6: WHY STUDENTS TRUST VIVIDHEDU ─────────────────────── */}
      <section className="border-b border-[var(--border)] bg-[var(--bg-surface)] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="mx-auto max-w-2xl text-center space-y-2.5">
            <span className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider t-accent">
              Why Choose Us
            </span>
            <h2 className="text-2xl font-extrabold tracking-tight t-text sm:text-4xl">
              Why Students Trust <span className="t-accent">VividhEdu</span>
            </h2>
            <p className="text-sm t-muted sm:text-base">
              We evaluate your academic background, budget and career aspirations first, then suggest accredited options for a confident decision.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {WHY_TRUST_BENEFITS.map((benefit) => {
              const Icon = benefit.icon;
              return (
                <div
                  key={benefit.title}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 shadow-2xs space-y-3 hover:border-[var(--border-focus)] transition-colors"
                >
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] t-accent">
                    <Icon size={19} aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-bold t-text">{benefit.title}</h3>
                  <p className="text-xs leading-relaxed t-muted">{benefit.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── SECTION 7: CAREER GOALS & 1-ON-1 COUNSELLING PANEL ──────────── */}
      <section className="border-b border-[var(--border)] bg-[var(--bg)] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-5">
              <div>
                <span className="eyebrow">Goal-Led Discovery</span>
                <h2 className="mt-1 text-2xl font-extrabold tracking-tight t-text sm:text-3xl">
                  Start from your career goal
                </h2>
                <p className="mt-1 text-sm t-muted">
                  Pick a career direction to discover skills required, relevant specialisations, and verified programmes.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {CAREER_GOALS.map((goal) => {
                  const Icon = goal.icon;
                  return (
                    <Link
                      key={goal.prompt}
                      href={goal.href}
                      className="spot-tool-card group flex items-start gap-3 p-4"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] t-accent">
                        <Icon size={17} aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold t-text group-hover:t-accent transition-colors leading-snug">
                          “{goal.prompt}”
                        </p>
                        <p className="mt-0.5 text-[11px] t-muted truncate">{goal.domain}</p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Clean Typographic Advisor Consultation Card (Zero AI Images) */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-[var(--border)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-5 shadow-sm">
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-dim)] px-3 py-1 text-[11px] font-bold uppercase tracking-wider t-accent">
                    <PhoneCall size={11} />
                    1-on-1 Free Consultation
                  </span>
                  <h3 className="text-xl font-extrabold t-text leading-snug">
                    Need help narrowing down universities, cutoffs, and fees?
                  </h3>
                  <p className="text-xs leading-relaxed t-muted">
                    Speak directly with a VividhEdu education advisor for practical, pressure-free shortlisting tailored to your budget and career goals.
                  </p>
                </div>

                <ul className="space-y-2.5 text-xs t-text">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={14} className="text-[var(--green)] shrink-0 mt-0.5" />
                    <span>Side-by-side fee structure and scholarship breakdown</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={14} className="text-[var(--green)] shrink-0 mt-0.5" />
                    <span>Honest eligibility &amp; exam cutoff assessment</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={14} className="text-[var(--green)] shrink-0 mt-0.5" />
                    <span>Assisted documentation and syllabus brochures</span>
                  </li>
                </ul>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      openEnquiry({
                        intent: "advisor_callback",
                        source: "homepage_mentor_card",
                        heading: "Book Free 1-on-1 Consultation",
                      })
                    }
                    className="btn-accent justify-center px-4 py-3 text-xs"
                  >
                    <PhoneCall size={13} />
                    Book Free Consultation
                  </button>
                  <Link
                    href="/onboard"
                    className="btn-primary justify-center px-4 py-3 text-xs font-semibold"
                  >
                    <Sparkles size={13} />
                    Get 2-Min Report
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── SECTION 8: HOW IT WORKS + HONEST DATA PROMISE ──────────────── */}
      <section className="border-b border-[var(--border)] bg-[var(--bg-surface)] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="eyebrow">Simple 4-Step Journey</span>
            <h2 className="text-2xl font-extrabold tracking-tight t-text sm:text-3xl">
              From exploring courses to confident admission
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS_STEPS.map((st) => (
              <div
                key={st.num}
                className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 space-y-2"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent-dim)] font-mono text-xs font-extrabold t-accent">
                  {st.num}
                </span>
                <h3 className="text-base font-bold t-text">{st.title}</h3>
                <p className="text-xs leading-relaxed t-muted">{st.description}</p>
              </div>
            ))}
          </div>

          {/* Transparent Data Integrity Card */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 sm:p-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="space-y-1.5 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--green)]">
                <ShieldCheck size={15} />
                Published Standards · Zero Fabricated Claims
              </div>
              <p className="text-sm font-bold t-text">
                We never sell top rankings, hide fees, or show invented testimonials.
              </p>
              <p className="text-xs leading-relaxed t-muted">
                Institutional credentials come from NIRF and verified disclosures. Missing items are marked transparently as &ldquo;Not verified&rdquo;.
              </p>
            </div>
            <Link
              href="/methodology"
              className="btn-secondary shrink-0 px-5 py-2.5 text-xs font-semibold"
            >
              Read Verification Standards →
            </Link>
          </div>
        </div>
      </section>

      {/* ── SECTION 9: FAQS & FINAL CONVERSION BANNER ────────────────────── */}
      <section className="py-14 bg-[var(--bg)]">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="space-y-4">
            <div className="text-center space-y-1.5">
              <span className="eyebrow">FAQs</span>
              <h2 className="text-2xl font-extrabold tracking-tight t-text sm:text-3xl">
                Common questions answered clearly
              </h2>
            </div>
            <div className="space-y-2.5">
              {HOMEPAGE_FAQS.map((faq, idx) => {
                const isOpen = faqOpen === idx;
                return (
                  <div
                    key={faq.q}
                    className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setFaqOpen(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold t-text hover:bg-[var(--bg-hover)] transition-colors"
                    >
                      <span className="flex items-center gap-2.5">
                        <HelpCircle size={16} className="t-accent shrink-0" />
                        {faq.q}
                      </span>
                      <ChevronDown
                        size={16}
                        className={`shrink-0 t-faint transition-transform ${isOpen ? "rotate-180" : ""}`}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-[var(--border-subtle)] px-5 pb-4 pt-3 text-xs leading-relaxed t-muted">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Final Clean Conversion Box */}
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--bg-surface)] p-8 sm:p-10 text-center space-y-5 shadow-sm">
            <h2 className="text-2xl font-extrabold tracking-tight t-text sm:text-4xl">
              Your next chapter starts with the right decision.
            </h2>
            <p className="mx-auto max-w-xl text-sm leading-relaxed t-muted sm:text-base">
              Book a free consultation with our advisors, generate your personalized 2-minute career &amp; ROI report, or explore verified courses right now.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() =>
                  openEnquiry({
                    intent: "advisor_callback",
                    source: "homepage_final_consult",
                    heading: "Book Free Consultation",
                  })
                }
                className="btn-accent px-7 py-3.5 text-sm"
              >
                <PhoneCall size={15} />
                Book Free Consultation
              </button>
              <Link href="/onboard" className="btn-primary px-7 py-3.5 text-sm font-semibold">
                <Sparkles size={15} />
                Get Your 2-Min Report →
              </Link>
              <Link href="/marketplace" className="btn-secondary px-6 py-3.5 text-sm font-semibold">
                Explore Courses
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
