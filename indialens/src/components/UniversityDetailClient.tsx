"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  ExternalLink,
  GitCompareArrows,
  GraduationCap,
  MapPin,
  PhoneCall,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { UnifiedCatalogItem, UniversityProfile } from "@/lib/catalog";
import { CourseListingCard } from "./CourseListingCard";
import { useEnquiry } from "./EnquiryContext";
import { UniversityEmblem } from "./UniversityEmblem";

function fmtRange(min: number | null, max: number | null): string {
  if (min === null && max === null) return "Fee structure verified upon enquiry";
  const f = (n: number) =>
    n >= 100000 ? `₹${(n / 100000).toFixed(2)} Lakhs` : `₹${Math.round(n).toLocaleString("en-IN")}`;
  if (min !== null && max !== null && min !== max) return `${f(min)} – ${f(max)}`;
  return f(min ?? max!);
}

export function UniversityDetailClient({
  university,
  relatedCourses,
}: {
  university: UniversityProfile;
  relatedCourses: UnifiedCatalogItem[];
}) {
  const { openEnquiry } = useEnquiry();
  const [levelFilter, setLevelFilter] = useState<"all" | "UG" | "PG">("all");

  const filteredPrograms = university.programs.filter((p) => {
    if (levelFilter === "all") return true;
    return p.level === levelFilter;
  });

  return (
    <div className="t-bg t-text pb-20">
      {/* University Header */}
      <section className="border-b border-[var(--border)] bg-[var(--bg-surface)]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-5">
          <Link
            href="/universities"
            className="inline-flex items-center gap-1.5 text-xs font-semibold t-muted hover:t-text"
          >
            <ArrowLeft size={14} />
            Back to University Directory
          </Link>

          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex items-start gap-4 max-w-3xl">
              <UniversityEmblem id={university.id} name={university.fullName} size="xl" />
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[var(--bg-chip)] px-2.5 py-0.5 text-xs font-semibold t-text">
                    {university.collegeType}
                  </span>
                  {university.nirfRank && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--green-dim)] px-2.5 py-0.5 text-xs font-semibold text-[var(--green)]">
                      <Award size={12} />
                      NIRF #{university.nirfRank}
                    </span>
                  )}
                  {university.naacGrade && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--blue-dim)] px-2.5 py-0.5 text-xs font-semibold text-[var(--blue)]">
                      <ShieldCheck size={12} />
                      NAAC {university.naacGrade}
                    </span>
                  )}
                </div>
                <h1 className="text-2xl font-extrabold tracking-tight t-text sm:text-4xl">
                  {university.fullName}
                </h1>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm t-muted">
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={14} className="t-faint" />
                    {university.city}, {university.state}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <BookOpen size={14} className="t-faint" />
                    {university.programCount} indexed{" "}
                    {university.programCount === 1 ? "programme" : "programmes"}
                  </span>
                  {university.establishedYear && (
                    <span>Established {university.establishedYear}</span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {university.websiteUrl && (
                <a
                  href={university.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary text-xs px-4 py-2.5"
                >
                  Official Website
                  <ExternalLink size={13} />
                </a>
              )}
              <button
                type="button"
                onClick={() =>
                  openEnquiry({
                    universityName: university.fullName,
                    intent: "advisor_callback",
                    source: `university_detail_${university.id}`,
                    heading: `Book Free Consultation for ${university.shortName}`,
                  })
                }
                className="btn-accent text-xs px-5 py-2.5"
              >
                <PhoneCall size={13} />
                Book Free Consultation
              </button>
              <Link
                href="/onboard"
                className="btn-secondary text-xs px-4 py-2.5 font-semibold"
              >
                <Sparkles size={13} className="t-accent" />
                Get Your 2-Min Report
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-8">
            {/* Overview & Accreditation */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 space-y-4">
              <h2 className="text-xl font-bold t-text">Institutional Overview & Recognition</h2>
              <p className="text-sm leading-relaxed t-muted">
                {university.fullName} ({university.shortName}) is a {university.collegeType}{" "}
                institution located in {university.city}, {university.state}, offering{" "}
                {university.programCount} indexed degree{" "}
                {university.programCount === 1 ? "programme" : "programmes"} across{" "}
                {university.popularSpecialisations.slice(0, 3).join(", ") || "core disciplines"}.
              </p>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-1.5 text-xs">
                  <p className="font-bold uppercase tracking-wider t-faint">
                    Recorded Accreditation & Ranking
                  </p>
                  <p className="t-text font-semibold">
                    NIRF Rank: {university.nirfRank ? `#${university.nirfRank}` : "Not recorded"}
                  </p>
                  <p className="t-text font-semibold">
                    NAAC Grade: {university.naacGrade ? university.naacGrade : "Not verified in registry"}
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-1.5 text-xs">
                  <p className="font-bold uppercase tracking-wider t-faint">
                    Total Programme Cost Range
                  </p>
                  <p className="text-base font-extrabold t-accent">
                    {fmtRange(university.minFeeInr, university.maxFeeInr)}
                  </p>
                  <p className="t-muted">Based on recorded tuition and living data.</p>
                </div>
              </div>
            </div>

            {/* Available Programmes */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold t-text">
                    Available Programmes at {university.shortName}
                  </h2>
                  <p className="text-xs t-muted">
                    Select any programme to view detailed fee breakdowns, career paths, and outcomes.
                  </p>
                </div>
                <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-1 text-xs">
                  {(["all", "UG", "PG"] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setLevelFilter(lvl)}
                      className={`rounded-lg px-3 py-1 font-semibold transition-colors ${
                        levelFilter === lvl ? "bg-[var(--accent)] text-white" : "t-muted hover:t-text"
                      }`}
                    >
                      {lvl === "all" ? "All" : lvl}
                    </button>
                  ))}
                </div>
              </div>

              {filteredPrograms.length === 0 ? (
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 text-center text-xs t-muted">
                  No {levelFilter} programmes listed under this institution filter.
                </div>
              ) : (
                <div className="grid gap-5 sm:grid-cols-2">
                  {filteredPrograms.map((prog) => (
                    <CourseListingCard
                      key={prog.id}
                      item={prog}
                      sourceTag={`university_prog_${university.id}`}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Admission Requirements Summary */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 space-y-4">
              <h2 className="text-xl font-bold t-text">General Admission Requirements</h2>
              <div className="space-y-3 text-xs leading-relaxed t-muted">
                <p>
                  Admissions to full-time degrees at {university.shortName} follow official national
                  or institutional entrance examinations depending on the programme level:
                </p>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={14} className="text-[var(--green)] shrink-0 mt-0.5" />
                    <span>
                      <strong className="t-text">Undergraduate Degrees:</strong> 10+2 qualifying
                      percentage plus applicable central counselling (e.g. JoSAA / CSAB / CUET / CLAT).
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={14} className="text-[var(--green)] shrink-0 mt-0.5" />
                    <span>
                      <strong className="t-text">Postgraduate Degrees:</strong> Recognised Bachelor&apos;s
                      degree plus entrance score (CAT, GATE, or university interview round).
                    </span>
                  </li>
                </ul>
              </div>
              <div className="pt-2">
                <Link
                  href="/admissions"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold t-accent hover:underline"
                >
                  <GraduationCap size={14} />
                  Check Your Entrance Exam Cutoff Odds →
                </Link>
              </div>
            </div>
          </div>

          {/* Right Sticky Enquiry & Tools Sidebar */}
          <aside className="lg:col-span-4 space-y-5">
            <div className="lg:sticky lg:top-20 space-y-5">
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 shadow-lg space-y-4">
                <span className="text-[11px] font-bold uppercase tracking-wider t-accent">
                  Admissions Support
                </span>
                <h3 className="text-lg font-bold t-text">
                  Enquire About {university.shortName}
                </h3>
                <p className="text-xs leading-relaxed t-muted">
                  Ask about upcoming deadlines, scholarship eligibility, or compare {university.shortName} with peer universities.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    openEnquiry({
                      universityName: university.fullName,
                      intent: "advisor_callback",
                      source: `university_sidebar_${university.id}`,
                      heading: `Book Free Consultation for ${university.shortName}`,
                    })
                  }
                  className="btn-primary w-full justify-center py-3 text-sm"
                >
                  <PhoneCall size={15} />
                  Book Free Consultation
                </button>
                <Link
                  href="/onboard"
                  className="btn-secondary w-full justify-center py-2.5 text-xs font-semibold"
                >
                  <Sparkles size={14} className="t-accent" />
                  Get Your 2-Min Report
                </Link>
                <Link
                  href="/compare"
                  className="btn-secondary w-full justify-center py-2.5 text-xs font-semibold"
                >
                  <GitCompareArrows size={14} />
                  Compare Universities
                </Link>
              </div>

              <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-5 space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wider t-text">
                  Popular Specialisations
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {university.popularSpecialisations.map((sp) => (
                    <span
                      key={sp}
                      className="rounded-md border border-[var(--border)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-medium t-text"
                    >
                      {sp}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Related Courses */}
        {relatedCourses.length > 0 && (
          <div className="mt-14 pt-10 border-t border-[var(--border)] space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold t-text">Related Courses & Programmes</h2>
              <Link href="/marketplace" className="text-xs font-semibold t-accent hover:underline">
                View All Courses →
              </Link>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {relatedCourses.map((rc) => (
                <CourseListingCard
                  key={rc.id}
                  item={rc}
                  sourceTag={`university_related_${university.id}`}
                  compact
                />
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
