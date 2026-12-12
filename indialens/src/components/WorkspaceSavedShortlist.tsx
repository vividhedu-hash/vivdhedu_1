"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Bookmark, GitCompareArrows, Trash2 } from "lucide-react";
import { useShortlist } from "./ShortlistContext";
import { useEnquiry } from "./EnquiryContext";

export function WorkspaceSavedShortlist() {
  const { saved, compareIds, removeSaved } = useShortlist();
  const { openEnquiry } = useEnquiry();

  return (
    <section
      id="saved"
      className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent-dim)] t-accent">
            <Bookmark size={16} />
          </span>
          <div>
            <h2 className="text-sm font-bold t-text">
              Saved Courses & Shortlist ({saved.length})
            </h2>
            <p className="text-[11px] t-muted">
              Courses and institutions you bookmark across the marketplace appear here.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {compareIds.length > 0 && (
            <Link href="/compare" className="btn-secondary text-xs px-3.5 py-1.5">
              <GitCompareArrows size={13} className="t-accent" />
              Compare Selected ({compareIds.length})
            </Link>
          )}
          <Link href="/marketplace" className="btn-primary text-xs px-3.5 py-1.5">
            Explore Courses
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>

      {saved.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg-surface)] px-4 py-6 text-center text-xs t-muted">
          No courses saved yet. Bookmark courses in the{" "}
          <Link href="/marketplace" className="t-accent font-semibold underline">
            Course Marketplace
          </Link>{" "}
          or{" "}
          <Link href="/universities" className="t-accent font-semibold underline">
            University Directory
          </Link>{" "}
          to organize them here.
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {saved.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <Link
                    href={item.href}
                    className="text-xs font-bold leading-snug t-text hover:t-accent line-clamp-2"
                  >
                    {item.title}
                  </Link>
                  <button
                    type="button"
                    onClick={() => removeSaved(item.id)}
                    aria-label={`Remove ${item.title} from shortlist`}
                    className="p-1 t-muted hover:text-[var(--red)] shrink-0"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
                <p className="mt-0.5 text-[11px] t-muted truncate">{item.subtitle}</p>
                <div className="mt-2 flex flex-wrap gap-2 text-[10px] t-faint">
                  {item.feeLabel && <span className="font-semibold t-text">{item.feeLabel}</span>}
                  {item.durationLabel && <span>· {item.durationLabel}</span>}
                  {item.modeLabel && <span>· {item.modeLabel}</span>}
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
                <Link href={item.href} className="text-[11px] font-semibold t-text hover:underline">
                  View Details
                </Link>
                <button
                  type="button"
                  onClick={() =>
                    openEnquiry({
                      courseName: item.title,
                      universityName: item.subtitle,
                      intent: "course_enquiry",
                      source: "workspace_shortlist",
                    })
                  }
                  className="text-[11px] font-semibold t-accent hover:underline"
                >
                  Enquire Now →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
