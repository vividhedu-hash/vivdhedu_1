"use client";

import React, { useState } from "react";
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
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
import type { UnifiedCatalogItem, UniversityProfile } from "@/lib/catalog";
import type { CollegeDegreeRecord } from "@/lib/mock-data";
import { CourseListingCard } from "./CourseListingCard";
import { useShortlist } from "./ShortlistContext";
import { useEnquiry } from "./EnquiryContext";
import { UniversityEmblem } from "./UniversityEmblem";

function fmtInr(v: number | null): string {
  if (v === null || !Number.isFinite(v)) return "Not recorded — confirm on enquiry";
  if (v === 0) return "Free / Tuition-exempt";
  if (v >= 100000) return `₹${(v / 100000).toFixed(2)} Lakhs (₹${Math.round(v).toLocaleString("en-IN")})`;
  return `₹${Math.round(v).toLocaleString("en-IN")}`;
}

export function CourseDetailClient({
  item,
  related,
  university,
  programRecord,
}: {
  item: UnifiedCatalogItem;
  related: UnifiedCatalogItem[];
  university: UniversityProfile | null;
  programRecord: CollegeDegreeRecord | null;
}) {
  const { isSaved, isCompared, toggleSaved, toggleCompare } = useShortlist();
  const { openEnquiry } = useEnquiry();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [loanPct, setLoanPct] = useState(80);
  const [tenureYears, setTenureYears] = useState(7);

  const saved = isSaved(item.id);
  const compared = isCompared(item.id);
  const feeForCalc = item.totalFeeInr ?? 0;

  // Quick monthly EMI formula (9.5% typical Indian education loan benchmark rate)
  const principal = Math.round(feeForCalc * (loanPct / 100));
  const monthlyRate = 0.095 / 12;
  const nMonths = tenureYears * 12;
  const estEmi =
    principal > 0
      ? Math.round(
          (principal * monthlyRate * Math.pow(1 + monthlyRate, nMonths)) /
            (Math.pow(1 + monthlyRate, nMonths) - 1),
        )
      : 0;

  const faqs = [
    {
      q: `Who is eligible for ${item.shortTitle}?`,
      a: item.eligibilitySummary,
    },
    {
      q: "Is total tuition verified and final?",
      a:
        item.totalFeeInr !== null
          ? `Recorded fee is ${fmtInr(item.totalFeeInr)} from ${item.source === "database" ? "verified institutional/provider records" : "our baseline index"}. Final institutional semester charges or scholarship waivers are confirmed during enquiry.`
          : "Exact fee details are awaiting verified confirmation for the upcoming intake. Use 'Enquire Now' to request the latest official fee structure.",
    },
    {
      q: "Can I compare this option with alternative courses before applying?",
      a: "Yes. Click 'Add to Compare' to evaluate duration, fees, recognition, and AI resilience metrics side by side on our Compare page.",
    },
  ];

  const sectionAnchors = [
    { id: "overview", label: "Overview" },
    { id: "eligibility", label: "Eligibility & Mode" },
    { id: "fees", label: "Fee Structure" },
    { id: "curriculum", label: "Curriculum" },
    { id: "careers", label: "Careers & Skills" },
    { id: "admission", label: "Admissions" },
    { id: "financing", label: "Financing" },
    { id: "faqs", label: "FAQs" },
  ];

  return (
    <div className="t-bg t-text pb-24 lg:pb-16">
      {/* 1. Course Overview Hero */}
      <section className="border-b border-[var(--border)] bg-[var(--bg-surface)]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/marketplace"
              className="inline-flex items-center gap-1.5 text-xs font-semibold t-muted hover:t-text"
            >
              <ArrowLeft size={14} />
              Back to Course Marketplace
            </Link>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  toggleSaved({
                    id: item.id,
                    kind: item.kind,
                    title: item.shortTitle,
                    subtitle: item.institution,
                    href: `/courses/${encodeURIComponent(item.slug)}`,
                    feeLabel: fmtInr(item.totalFeeInr),
                    durationLabel: item.durationLabel,
                    modeLabel: item.mode,
                  })
                }
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  saved
                    ? "border-[var(--accent)] bg-[var(--accent-dim)] t-accent"
                    : "border-[var(--border)] bg-[var(--bg-elevated)] t-text"
                }`}
              >
                <Bookmark size={14} className={saved ? "fill-current" : ""} />
                {saved ? "Saved" : "Save Course"}
              </button>
              <button
                type="button"
                onClick={() =>
                  toggleCompare({
                    id: item.id,
                    kind: item.kind,
                    title: item.shortTitle,
                    subtitle: item.institution,
                    href: `/courses/${encodeURIComponent(item.slug)}`,
                    feeLabel: fmtInr(item.totalFeeInr),
                    durationLabel: item.durationLabel,
                    modeLabel: item.mode,
                  })
                }
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  compared
                    ? "border-[var(--blue)] bg-[var(--blue-dim)] text-[var(--blue)]"
                    : "border-[var(--border)] bg-[var(--bg-elevated)] t-text"
                }`}
              >
                <GitCompareArrows size={14} />
                {compared ? "Added to Compare" : "Add to Compare"}
              </button>
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[var(--accent)] px-3 py-0.5 text-xs font-bold text-white">
                  {item.level}
                </span>
                <span className="rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-0.5 text-xs font-medium t-text">
                  {item.category}
                </span>
                {item.accreditationLabel && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--green-dim)] px-3 py-0.5 text-xs font-semibold text-[var(--green)]">
                    <ShieldCheck size={12} />
                    {item.accreditationLabel}
                  </span>
                )}
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight t-text sm:text-4xl">
                {item.title}
              </h1>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm t-muted">
                <span className="inline-flex items-center gap-1.5 font-semibold t-text">
                  <Building2 size={15} className="t-accent" />
                  {university ? (
                    <Link
                      href={`/universities/${encodeURIComponent(university.id)}`}
                      className="hover:underline"
                    >
                      {item.institution}
                    </Link>
                  ) : (
                    item.institution
                  )}
                </span>
                {item.location && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin size={14} className="t-faint" />
                    {item.location}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <Clock size={14} className="t-faint" />
                  {item.durationLabel}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Laptop size={14} className="t-faint" />
                  {item.mode}
                </span>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    openEnquiry({
                      courseName: item.title,
                      universityName: item.institution,
                      intent: "course_enquiry",
                      source: `course_detail_hero_${item.id}`,
                    })
                  }
                  className="btn-accent px-6 py-3 text-sm"
                >
                  Enquire Now
                  <ArrowRight size={15} />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    openEnquiry({
                      courseName: item.title,
                      universityName: item.institution,
                      intent: "advisor_callback",
                      source: `course_consult_${item.id}`,
                      heading: `Book Free Consultation for ${item.shortTitle}`,
                    })
                  }
                  className="btn-primary px-5 py-3 text-sm"
                >
                  <PhoneCall size={14} />
                  Book Free Consultation
                </button>
                <button
                  type="button"
                  onClick={() =>
                    openEnquiry({
                      courseName: item.title,
                      universityName: item.institution,
                      intent: "brochure_request",
                      source: `course_brochure_${item.id}`,
                    })
                  }
                  className="btn-secondary px-5 py-3 text-sm font-semibold"
                >
                  <FileText size={15} />
                  Request Syllabus &amp; Brochure
                </button>
                {item.externalUrl && (
                  <a
                    href={item.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-ghost px-4 py-3 text-sm font-semibold"
                  >
                    Official Source
                    <ExternalLink size={14} />
                  </a>
                )}
              </div>
            </div>

            {/* Key Quick Metrics Snapshot Box */}
            <div className="lg:col-span-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 shadow-md space-y-3">
              <div className="flex items-center gap-3 pb-3 border-b border-[var(--border-subtle)]">
                <UniversityEmblem id={item.institutionId} name={item.institution} size="sm" />
                <div className="min-w-0">
                  <span className="block text-[10px] font-bold uppercase tracking-wider t-faint">
                    {item.source === "database" ? "Live Record" : "Baseline Index"}
                  </span>
                  <span className="block text-xs font-bold t-text truncate">
                    {item.institution}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between pb-1">
                <span className="text-xs font-bold uppercase tracking-wider t-muted">
                  Programme Snapshot
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="block t-faint">Total Fee</span>
                  <span className="mt-0.5 block font-bold t-text">
                    {item.totalFeeInr !== null
                      ? item.totalFeeInr >= 100000
                        ? `₹${(item.totalFeeInr / 100000).toFixed(2)}L`
                        : `₹${Math.round(item.totalFeeInr).toLocaleString("en-IN")}`
                      : "On Enquiry"}
                  </span>
                </div>
                <div>
                  <span className="block t-faint">Duration</span>
                  <span className="mt-0.5 block font-bold t-text">{item.durationLabel}</span>
                </div>
                <div>
                  <span className="block t-faint">Median Outcome</span>
                  <span className="mt-0.5 block font-bold t-text">
                    {item.medianSalaryInr !== null
                      ? `₹${(item.medianSalaryInr / 100000).toFixed(1)}L / yr`
                      : "Not recorded"}
                  </span>
                </div>
                <div>
                  <span className="block t-faint">AI Resilience</span>
                  <span className="mt-0.5 block font-bold text-[var(--green)]">
                    {item.aiResilienceScore !== null ? `${item.aiResilienceScore}/100` : "See tool"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sticky Section Anchor Bar */}
      <nav aria-label="Course detail sections" className="sticky-subnav hidden md:block">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex items-center gap-1 overflow-x-auto py-2.5 no-scrollbar">
          {sectionAnchors.map((sec) => (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              className="shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold t-muted hover:bg-[var(--bg-hover)] hover:t-text transition-colors"
            >
              {sec.label}
            </a>
          ))}
        </div>
      </nav>

      {/* Main Two-Column Content */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left Detailed Sections (1-15) */}
          <div className="lg:col-span-8 space-y-8">
            {/* 2 & 3. Description + Institution */}
            <div id="overview" className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 space-y-4">
              <h2 className="text-xl font-bold t-text">Course Overview & Institution</h2>
              <p className="text-sm leading-relaxed t-muted">{item.description}</p>

              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider t-faint">
                    Offered By
                  </p>
                  <p className="text-base font-bold t-text">{item.institution}</p>
                  <p className="text-xs t-muted">
                    {item.location || "Online"} · {item.accreditationLabel || "Verified Institution"}
                  </p>
                </div>
                {university && (
                  <Link
                    href={`/universities/${encodeURIComponent(university.id)}`}
                    className="btn-secondary text-xs px-4 py-2 shrink-0"
                  >
                    View Institutional Profile
                    <ArrowRight size={13} />
                  </Link>
                )}
              </div>
            </div>

            {/* 4 & 5. Eligibility, Duration & Learning Format */}
            <div id="eligibility" className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 space-y-4">
              <h2 className="text-xl font-bold t-text">Eligibility, Duration & Format</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                  <p className="text-xs font-bold uppercase tracking-wider t-faint">
                    Eligibility Criteria
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed t-text">{item.eligibilitySummary}</p>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2 text-sm">
                  <p className="text-xs font-bold uppercase tracking-wider t-faint">
                    Duration & Learning Mode
                  </p>
                  <p className="t-text font-semibold">
                    Duration: {item.durationLabel}
                  </p>
                  <p className="t-muted text-xs">
                    Format: <strong className="t-text">{item.mode}</strong> ·{" "}
                    {item.mode === "Online"
                      ? "Self-paced lectures, projects and flexible assessment"
                      : "Classroom instruction, labs and campus peer cohort"}
                  </p>
                </div>
              </div>
            </div>

            {/* 6. Complete Fee Structure */}
            <div id="fees" className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 space-y-4">
              <h2 className="text-xl font-bold t-text">Complete Fee Structure</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--border)] t-muted">
                      <th className="py-2.5 pr-4 font-semibold">Fee Component</th>
                      <th className="py-2.5 font-semibold">Recorded Amount (INR)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {item.kind === "program" ? (
                      <>
                        <tr>
                          <td className="py-3 pr-4 t-muted">Annual Tuition Fee</td>
                          <td className="py-3 font-semibold t-text">
                            {fmtInr(item.annualTuitionInr)}
                          </td>
                        </tr>
                        <tr>
                          <td className="py-3 pr-4 t-muted">Hostel & Campus Living (Est.)</td>
                          <td className="py-3 font-semibold t-text">
                            {fmtInr(item.hostelLivingInr)}
                          </td>
                        </tr>
                        <tr>
                          <td className="py-3 pr-4 font-bold t-text">
                            Estimated Total Programme Cost ({item.durationLabel})
                          </td>
                          <td className="py-3 font-extrabold t-accent">
                            {fmtInr(item.totalFeeInr)}
                          </td>
                        </tr>
                      </>
                    ) : (
                      <tr>
                        <td className="py-3 pr-4 font-bold t-text">Course Enrolment Fee</td>
                        <td className="py-3 font-extrabold t-accent">{fmtInr(item.totalFeeInr)}</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <p className="text-[11px] t-faint">
                Fee values come directly from institutional disclosures and provider listings. Unrecorded charges remain unestimated.
              </p>
            </div>

            {/* 7 & 8. Curriculum & Specialisations */}
            <div id="curriculum" className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-bold t-text">Curriculum Focus & Specialisations</h2>
                <button
                  type="button"
                  onClick={() =>
                    openEnquiry({
                      courseName: item.title,
                      universityName: item.institution,
                      intent: "brochure_request",
                      source: `curriculum_${item.id}`,
                    })
                  }
                  className="text-xs font-semibold t-accent hover:underline"
                >
                  Request Official Module Breakdown →
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {item.specialisations.map((sp, i) => (
                  <div
                    key={sp}
                    className="flex items-start gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[var(--accent-dim)] text-[11px] font-bold t-accent">
                      {i + 1}
                    </span>
                    <div>
                      <p className="text-xs font-bold t-text">{sp}</p>
                      <p className="mt-0.5 text-[11px] t-muted">
                        Core competency covered across labs, projects or assessments.
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 9 & 10. Career Opportunities, Outcomes & Accreditation */}
            <div id="careers" className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 space-y-5">
              <h2 className="text-xl font-bold t-text">Career Pathways, Outcomes & Recognition</h2>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider t-faint mb-2">
                  Target Career Roles
                </p>
                <div className="flex flex-wrap gap-2">
                  {item.careerPaths.map((cp) => (
                    <Link
                      key={cp}
                      href={`/careers`}
                      className="rounded-full border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-semibold t-text hover:border-[var(--accent)]"
                    >
                      {cp}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
                  <span className="text-[11px] t-faint block">Median Starting Package</span>
                  <span className="mt-1 block text-sm font-bold t-text">
                    {item.medianSalaryInr !== null
                      ? `₹${(item.medianSalaryInr / 100000).toFixed(1)} LPA`
                      : "Not recorded"}
                  </span>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
                  <span className="text-[11px] t-faint block">Placement Rate</span>
                  <span className="mt-1 block text-sm font-bold t-text">
                    {item.placementRatePct !== null ? `${item.placementRatePct}%` : "Not recorded"}
                  </span>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
                  <span className="text-[11px] t-faint block">AI Career Resilience</span>
                  <span className="mt-1 block text-sm font-bold text-[var(--green)]">
                    {item.aiResilienceScore !== null ? `${item.aiResilienceScore}/100` : "View Model"}
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4 flex items-start gap-3">
                <Award size={18} className="t-accent shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <p className="font-bold t-text">Accreditation & Recognition</p>
                  <p className="t-muted leading-relaxed">
                    {item.nirfRank ? `Ranked #${item.nirfRank} in NIRF disclosures. ` : ""}
                    {item.naacGrade ? `Recorded NAAC Grade: ${item.naacGrade}. ` : ""}
                    {!item.nirfRank && !item.naacGrade
                      ? `${item.accreditationLabel || item.institution} — verify university statutory approvals before paying institutional fees.`
                      : ""}
                  </p>
                </div>
              </div>
            </div>

            {/* 11. Admission Process */}
            <div id="admission" className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 space-y-4">
              <h2 className="text-xl font-bold t-text">Admission & Application Flow</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  {
                    step: "Step 1",
                    title: "Verify Eligibility & Budget",
                    text: "Review entrance exam cutoffs, fee requirements and scholarship options.",
                  },
                  {
                    step: "Step 2",
                    title: "Submit Enquiry or Shortlist",
                    text: "Request verified brochures and intake dates cleanly without payment commitment.",
                  },
                  {
                    step: "Step 3",
                    title: "Prepare Documents / Entrance",
                    text: "Organise transcripts, test scores and portfolio projects if required.",
                  },
                  {
                    step: "Step 4",
                    title: "Apply Directly With Guidance",
                    text: "Complete official university or provider application once your choice is verified.",
                  },
                ].map((s) => (
                  <div
                    key={s.step}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
                  >
                    <span className="text-[11px] font-bold t-accent">{s.step}</span>
                    <p className="mt-1 text-sm font-bold t-text">{s.title}</p>
                    <p className="mt-1 text-xs t-muted leading-relaxed">{s.text}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* 12. Scholarships & Quick Financing Calculator */}
            <div id="financing" className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-bold t-text">Financing & Loan Estimate</h2>
                <Link
                  href="/resources#scholarships"
                  className="text-xs font-semibold t-accent hover:underline"
                >
                  Explore Scholarship Guide →
                </Link>
              </div>

              {feeForCalc > 0 ? (
                <div className="grid gap-4 sm:grid-cols-3 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4 text-xs">
                  <div>
                    <label htmlFor="cd-loan-pct" className="form-label">
                      Loan Share ({loanPct}%)
                    </label>
                    <input
                      id="cd-loan-pct"
                      type="range"
                      min={20}
                      max={100}
                      step={5}
                      value={loanPct}
                      onChange={(e) => setLoanPct(Number(e.target.value))}
                      className="w-full accent-[var(--accent)]"
                    />
                    <span className="block mt-1 font-semibold t-text">
                      Principal: ₹{principal.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div>
                    <label htmlFor="cd-tenure" className="form-label">
                      Repayment Tenure ({tenureYears} yrs)
                    </label>
                    <input
                      id="cd-tenure"
                      type="range"
                      min={3}
                      max={12}
                      value={tenureYears}
                      onChange={(e) => setTenureYears(Number(e.target.value))}
                      className="w-full accent-[var(--accent)]"
                    />
                    <span className="block mt-1 t-muted">Assumed 9.5% p.a. reference rate</span>
                  </div>
                  <div className="flex flex-col justify-center">
                    <span className="t-faint uppercase tracking-wider font-semibold">
                      Estimated Monthly EMI
                    </span>
                    <span className="mt-1 text-xl font-extrabold t-accent">
                      ₹{estEmi.toLocaleString("en-IN")}/mo
                    </span>
                  </div>
                </div>
              ) : (
                <p className="text-xs t-muted">
                  Check the full Education Loan Calculator to model custom fee and EMI scenarios.
                </p>
              )}

              <Link
                href="/compare#loan-calculator"
                className="inline-flex items-center gap-1.5 text-xs font-semibold t-accent hover:underline"
              >
                <Wallet size={14} />
                Open Full Education Loan Calculator
              </Link>
            </div>

            {/* 15. FAQs */}
            <div id="faqs" className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 space-y-3">
              <h2 className="text-xl font-bold t-text">Course FAQs</h2>
              {faqs.map((f, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={f.q}
                    className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)]"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-xs font-bold t-text"
                    >
                      <span className="flex items-center gap-2">
                        <HelpCircle size={14} className="t-accent shrink-0" />
                        {f.q}
                      </span>
                      <ChevronDown
                        size={14}
                        className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-[var(--border-subtle)] px-4 pb-3 pt-2 text-xs t-muted leading-relaxed">
                        {f.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Sticky Conversion & Intelligence Tools Sidebar */}
          <aside className="lg:col-span-4 space-y-5">
            <div className="lg:sticky lg:top-20 space-y-5">
              {/* Primary Enquiry & Assisted Application Card */}
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 shadow-lg space-y-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider t-accent">
                    Interested in this course?
                  </span>
                  <h3 className="mt-1 text-lg font-bold t-text">
                    Get Verified Fee, Eligibility & Admission Help
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed t-muted">
                    Speak with an advisor for the latest intake dates, curriculum breakdown, and alternative comparisons.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      openEnquiry({
                        courseName: item.title,
                        universityName: item.institution,
                        intent: "advisor_callback",
                        source: `sticky_sidebar_${item.id}`,
                        heading: `Book Free Consultation for ${item.shortTitle}`,
                      })
                    }
                    className="btn-accent w-full justify-center py-3 text-sm"
                  >
                    <PhoneCall size={15} />
                    Book Free Consultation
                  </button>
                  <Link
                    href="/onboard"
                    className="btn-primary w-full justify-center py-2.5 text-xs font-semibold"
                  >
                    <Sparkles size={14} />
                    Get Your 2-Min Report
                  </Link>
                  <button
                    type="button"
                    onClick={() =>
                      openEnquiry({
                        courseName: item.title,
                        universityName: item.institution,
                        intent: "admission_support",
                        source: `sticky_apply_${item.id}`,
                      })
                    }
                    className="btn-secondary w-full justify-center py-2.5 text-xs font-semibold"
                  >
                    Request Syllabus &amp; Brochure
                  </button>
                </div>

                <div className="pt-2 border-t border-[var(--border-subtle)] text-[11px] t-muted flex items-center gap-2">
                  <CheckCircle2 size={13} className="text-[var(--green)] shrink-0" />
                  <span>Transparent enquiry · Zero fee or forced commitment</span>
                </div>
              </div>

              {/* Contextual Intelligence Tools Links */}
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-5 space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider t-text">
                  Evaluate This Choice Deeper
                </p>
                <div className="space-y-2 text-xs">
                  <Link
                    href="/compare"
                    className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 font-semibold t-text hover:border-[var(--accent)]"
                  >
                    <span className="flex items-center gap-2">
                      <GitCompareArrows size={14} className="t-accent" />
                      Compare Against Peers
                    </span>
                    <ArrowRight size={13} />
                  </Link>
                  <Link
                    href="/analyze"
                    className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 font-semibold t-text hover:border-[var(--accent)]"
                  >
                    <span className="flex items-center gap-2">
                      <Calculator size={14} className="text-[var(--blue)]" />
                      Model 20-Year ROI
                    </span>
                    <ArrowRight size={13} />
                  </Link>
                  <Link
                    href="/job-security"
                    className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 font-semibold t-text hover:border-[var(--accent)]"
                  >
                    <span className="flex items-center gap-2">
                      <ShieldCheck size={14} className="text-[var(--green)]" />
                      Assess AI Career Resilience
                    </span>
                    <ArrowRight size={13} />
                  </Link>
                  {programRecord && (
                    <Link
                      href={`/college/${encodeURIComponent(programRecord.id)}`}
                      className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2.5 font-semibold t-text hover:border-[var(--accent)]"
                    >
                      <span className="flex items-center gap-2">
                        <Compass size={14} className="t-accent" />
                        Full Analytical Profile
                      </span>
                      <ArrowRight size={13} />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* 13. Related Programmes */}
        {related.length > 0 && (
          <div className="mt-14 pt-10 border-t border-[var(--border)] space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold t-text">Related Courses & Alternatives</h2>
              <Link href="/marketplace" className="text-xs font-semibold t-accent hover:underline">
                Browse All Courses →
              </Link>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((rel) => (
                <CourseListingCard key={rel.id} item={rel} sourceTag="course_detail_related" compact />
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Mobile Sticky Bottom Conversion CTA */}
      <div className="fixed bottom-0 inset-x-0 z-40 border-t border-[var(--border)] bg-[var(--bg-elevated)]/95 backdrop-blur-md px-4 py-3 flex items-center justify-between gap-3 lg:hidden">
        <div className="min-w-0">
          <p className="text-xs font-bold t-text truncate">{item.shortTitle}</p>
          <p className="text-[11px] t-muted truncate">{fmtInr(item.totalFeeInr)}</p>
        </div>
        <button
          type="button"
          onClick={() =>
            openEnquiry({
              courseName: item.title,
              universityName: item.institution,
              intent: "advisor_callback",
              source: `mobile_sticky_${item.id}`,
            })
          }
          className="btn-accent px-5 py-2.5 text-xs shrink-0"
        >
          Book Consultation
        </button>
      </div>
    </div>
  );
}
