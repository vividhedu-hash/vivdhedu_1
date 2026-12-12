"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import type { UniversityProfile } from "@/lib/catalog";
import { UniversityEmblem } from "./UniversityEmblem";

function formatFeeRange(min: number | null, max: number | null): string {
  if (min === null && max === null) return "Fee structure on enquiry";
  const fmt = (v: number) =>
    v >= 100000 ? `₹${(v / 100000).toFixed(1)}L` : `₹${Math.round(v).toLocaleString("en-IN")}`;
  if (min !== null && max !== null && min !== max) {
    return `${fmt(min)} – ${fmt(max)}`;
  }
  const single = min ?? max!;
  return `${fmt(single)} total`;
}

export function UniversityCard({ uni }: { uni: UniversityProfile; index?: number }) {
  const detailHref = `/universities/${encodeURIComponent(uni.id)}`;
  const exploreHref = `/marketplace?institution=${encodeURIComponent(uni.id)}`;

  return (
    <article className="marketplace-card flex flex-col justify-between p-5 h-full">
      <div>
        {/* Official Institution Logo Header Stage */}
        <div className="flex items-start justify-between gap-2 mb-3.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {uni.nirfRank && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-dim)] px-2.5 py-0.5 text-[10.5px] font-semibold t-accent">
                <Award size={10} aria-hidden="true" />
                NIRF #{uni.nirfRank}
              </span>
            )}
            {uni.naacGrade && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border)] px-2 py-0.5 text-[10px] font-semibold t-text">
                <ShieldCheck size={10} className="t-muted" aria-hidden="true" />
                NAAC {uni.naacGrade}
              </span>
            )}
          </div>
          <span className="rounded-full bg-[var(--bg-chip)] px-2 py-0.5 text-[10px] font-medium t-muted shrink-0">
            {uni.collegeType}
          </span>
        </div>

        <Link href={detailHref} className="block mb-3.5 hover:opacity-90 transition-opacity">
          <UniversityEmblem id={uni.id} name={uni.fullName} variant="showcase" />
        </Link>

        {/* Institution Name & City */}
        <div className="min-w-0">
          <Link
            href={detailHref}
            className="block text-[15px] font-bold leading-snug t-text hover:t-accent transition-colors line-clamp-2 break-words"
          >
            {uni.fullName}
          </Link>
          <p className="mt-1 flex items-center gap-1 text-xs t-muted truncate">
            <MapPin size={12} className="shrink-0 t-faint" aria-hidden="true" />
            {uni.city}, {uni.state}
          </p>
        </div>

        {/* Metrics Summary */}
        <div className="mt-3.5 grid grid-cols-3 gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-xs">
          <div className="min-w-0">
            <span className="block text-[10px] uppercase tracking-wider t-faint truncate">Type</span>
            <span className="mt-0.5 block font-semibold t-text capitalize truncate">{uni.collegeType}</span>
          </div>
          <div className="min-w-0">
            <span className="block text-[10px] uppercase tracking-wider t-faint truncate">Courses</span>
            <span className="mt-0.5 flex items-center gap-1 font-semibold t-text">
              <BookOpen size={12} className="t-faint shrink-0" />
              {uni.programCount}
            </span>
          </div>
          <div className="min-w-0">
            <span className="block text-[10px] uppercase tracking-wider t-faint truncate">Est.</span>
            <span className="mt-0.5 block font-semibold t-text truncate">
              {uni.establishedYear ? uni.establishedYear : "Verified"}
            </span>
          </div>
        </div>

        {/* Fee Summary */}
        <div className="mt-3 flex items-center justify-between gap-2 text-xs px-0.5">
          <span className="t-muted flex items-center gap-1 truncate">
            <Building2 size={12} className="t-faint shrink-0" />
            {uni.learningMode}
          </span>
          <span className="font-semibold t-text shrink-0">
            {formatFeeRange(uni.minFeeInr, uni.maxFeeInr)}
          </span>
        </div>

        {/* Popular Specialisations */}
        {uni.popularSpecialisations.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {uni.popularSpecialisations.slice(0, 3).map((sp) => (
              <span
                key={sp}
                className="rounded-md bg-[var(--bg-chip)] px-2 py-0.5 text-[11px] font-medium t-muted"
              >
                {sp}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* CTAs */}
      <div className="mt-4 pt-3.5 border-t border-[var(--border-subtle)] grid grid-cols-2 gap-2">
        <Link href={detailHref} className="btn-secondary justify-center px-2 py-2 text-[11.5px] font-semibold">
          View Profile
        </Link>
        <Link href={exploreHref} className="btn-primary justify-center px-2 py-2 text-[11.5px] font-semibold">
          Courses
          <ArrowRight size={12} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
