"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  Building2,
  Clock,
  GitCompareArrows,
  Laptop,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import type { UnifiedCatalogItem } from "@/lib/catalog";
import { useShortlist } from "./ShortlistContext";
import { useEnquiry } from "./EnquiryContext";
import { UniversityEmblem } from "./UniversityEmblem";

function formatFee(inr: number | null): string {
  if (inr === null || !Number.isFinite(inr)) return "Fee on enquiry";
  if (inr === 0) return "Free / Tuition-exempt";
  if (inr >= 100000) {
    const lakhs = inr / 100000;
    return `₹${Number.isInteger(lakhs) ? lakhs : lakhs.toFixed(1)}L total`;
  }
  return `₹${Math.round(inr).toLocaleString("en-IN")}`;
}

export function CourseListingCard({
  item,
  sourceTag = "marketplace_card",
  compact = false,
}: {
  item: UnifiedCatalogItem;
  sourceTag?: string;
  compact?: boolean;
}) {
  const { isSaved, isCompared, toggleSaved, toggleCompare } = useShortlist();
  const { openEnquiry } = useEnquiry();

  const saved = isSaved(item.id);
  const compared = isCompared(item.id);
  const detailHref = `/courses/${encodeURIComponent(item.slug)}`;

  const handleSave = () => {
    toggleSaved({
      id: item.id,
      kind: item.kind,
      title: item.shortTitle,
      subtitle: item.institution,
      href: detailHref,
      feeLabel: formatFee(item.totalFeeInr),
      durationLabel: item.durationLabel,
      modeLabel: item.mode,
    });
  };

  const handleCompare = () => {
    toggleCompare({
      id: item.id,
      kind: item.kind,
      title: item.shortTitle,
      subtitle: item.institution,
      href: detailHref,
      feeLabel: formatFee(item.totalFeeInr),
      durationLabel: item.durationLabel,
      modeLabel: item.mode,
    });
  };

  return (
    <article className="marketplace-card flex flex-col justify-between p-5 h-full">
      <div>
        {/* Top Metadata Row */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center rounded-full bg-[var(--accent-dim)] px-2.5 py-0.5 text-[11px] font-semibold t-accent">
              {item.level}
            </span>
            <span className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-[11px] font-medium t-muted">
              {item.category}
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleSave}
              aria-label={saved ? `Remove ${item.title} from saved shortlist` : `Save ${item.title} to shortlist`}
              title={saved ? "Saved in shortlist" : "Save course"}
              className={`rounded-lg border p-1.5 transition-colors ${
                saved
                  ? "border-[var(--accent)] bg-[var(--accent-dim)] t-accent"
                  : "border-[var(--border)] bg-[var(--bg-surface)] t-muted hover:t-text"
              }`}
            >
              <Bookmark size={14} className={saved ? "fill-current" : ""} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleCompare}
              aria-label={compared ? `Remove ${item.title} from comparison` : `Add ${item.title} to comparison`}
              title={compared ? "Added to compare" : "Compare course"}
              className={`rounded-lg border p-1.5 transition-colors ${
                compared
                  ? "border-[var(--accent)] bg-[var(--accent-dim)] t-accent"
                  : "border-[var(--border)] bg-[var(--bg-surface)] t-muted hover:t-text"
              }`}
            >
              <GitCompareArrows size={14} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Crest + Title & Institution */}
        <div className="mt-3.5 flex items-start gap-3">
          <UniversityEmblem id={item.institutionId} name={item.institution} size="sm" />
          <div className="min-w-0">
            <Link
              href={detailHref}
              className="block text-[15px] font-bold leading-snug t-text hover:t-accent transition-colors line-clamp-2 break-words"
            >
              {item.title}
            </Link>
            <div className="mt-1 flex items-center gap-1.5 text-xs t-muted">
              <Building2 size={12} className="shrink-0 t-faint" aria-hidden="true" />
              {item.institutionId ? (
                <Link
                  href={`/universities/${encodeURIComponent(item.institutionId)}`}
                  className="truncate font-medium hover:t-text hover:underline"
                >
                  {item.institution}
                </Link>
              ) : (
                <span className="truncate font-medium">{item.institution}</span>
              )}
            </div>
          </div>
        </div>

        {/* Short Description */}
        {!compact && (
          <p className="mt-2.5 text-xs leading-relaxed t-muted line-clamp-2">
            {item.description}
          </p>
        )}

        {/* Key Facts Grid */}
        <div className="mt-3.5 grid grid-cols-2 gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs">
          <div>
            <span className="block text-[10px] uppercase tracking-wider t-faint">Total Fee</span>
            <span className="mt-0.5 block font-bold t-text">{formatFee(item.totalFeeInr)}</span>
          </div>
          <div>
            <span className="block text-[10px] uppercase tracking-wider t-faint">Duration</span>
            <span className="mt-0.5 flex items-center gap-1 font-semibold t-text">
              <Clock size={12} className="t-faint shrink-0" aria-hidden="true" />
              {item.durationLabel}
            </span>
          </div>
          <div>
            <span className="block text-[10px] uppercase tracking-wider t-faint">Format</span>
            <span className="mt-0.5 flex items-center gap-1 font-medium t-text">
              {item.mode === "Online" ? (
                <Laptop size={12} className="t-muted shrink-0" aria-hidden="true" />
              ) : (
                <MapPin size={12} className="t-muted shrink-0" aria-hidden="true" />
              )}
              {item.mode}
            </span>
          </div>
          <div>
            <span className="block text-[10px] uppercase tracking-wider t-faint">Recognition</span>
            <span className="mt-0.5 flex items-center gap-1 font-medium t-text truncate">
              <ShieldCheck size={12} className="text-[var(--green)] shrink-0" aria-hidden="true" />
              <span className="truncate">{item.accreditationLabel || "Standard Curriculum"}</span>
            </span>
          </div>
        </div>

        {/* Specialisations */}
        {item.specialisations.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {item.specialisations.slice(0, 3).map((sp) => (
              <span
                key={sp}
                className="rounded-md bg-[var(--bg-chip)] px-2 py-0.5 text-[11px] font-medium t-muted"
              >
                {sp}
              </span>
            ))}
            {item.specialisations.length > 3 && (
              <span className="rounded-md px-1.5 py-0.5 text-[11px] t-faint">
                +{item.specialisations.length - 3} more
              </span>
            )}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="mt-4 pt-3.5 border-t border-[var(--border-subtle)] grid grid-cols-2 gap-2">
        <Link
          href={detailHref}
          className="btn-secondary justify-center px-2.5 py-2 text-xs font-semibold"
        >
          View Details
        </Link>
        <button
          type="button"
          onClick={() =>
            openEnquiry({
              courseName: item.title,
              universityName: item.institution,
              intent: "course_enquiry",
              source: sourceTag,
            })
          }
          className="btn-primary justify-center px-2.5 py-2 text-xs font-semibold"
        >
          Enquire Now
          <ArrowRight size={13} aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
