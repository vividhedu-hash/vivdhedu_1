"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Calculator,
  Layers,
  ArrowRight,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

type TabId = "courses" | "roi" | "portfolio";

const TABS: Array<{
  id: TabId;
  label: string;
  icon: typeof BookOpen;
  badge: string;
  title: string;
  desc: string;
  highlights: string[];
  linkLabel: string;
  href: string;
}> = [
  {
    id: "courses",
    label: "Courses & Degrees",
    icon: BookOpen,
    badge: "Matched to Your Goals",
    title: "Online MBA, MCA, Gen AI & Certifications",
    desc: "Compare accredited degrees and skill tracks side-by-side by total fee, duration, and target roles.",
    highlights: [
      "PG, UG, Executive & Gen AI pathways in one catalog",
      "Skill-gap matching against your current skills & budget",
      "Zero paid placements or hidden counselling fees",
    ],
    linkLabel: "Browse Course Catalog",
    href: "/marketplace",
  },
  {
    id: "roi",
    label: "20-Year ROI Link",
    icon: Calculator,
    badge: "Connected Valuation",
    title: "Price Every Degree Before You Enroll",
    desc: "Every program connects to our 20-year cash-flow model, loan payback speed, and admission cutoff odds.",
    highlights: [
      "P10–P90 salary range & break-even payback horizon",
      "AI-automation exposure built into every career path",
      "Category-adjusted admission odds from cutoffs",
    ],
    linkLabel: "Compare Colleges & ROI",
    href: "/explore",
  },
  {
    id: "portfolio",
    label: "Portfolio & Mentor",
    icon: Layers,
    badge: "1:1 Guided Support",
    title: "Stand Out With Real Projects & Guidance",
    desc: "Turn coursework into verifiable portfolio artifacts and get citation-backed answers from your 1:1 mentor.",
    highlights: [
      "Angular Spike score & X-Y-Z achievement structuring",
      "Predatory journal check before research submission",
      "2-minute Career Sorted roadmap inside your Workspace",
    ],
    linkLabel: "Open Portfolio Studio",
    href: "/portfolio-builder",
  },
];

export function HeroShowcaseCard() {
  const [active, setActive] = useState<TabId>("courses");
  const current = TABS.find((t) => t.id === active) ?? TABS[0];

  return (
    <div className="rounded-3xl border border-line/15 bg-elevated/95 p-5 sm:p-6 shadow-md backdrop-blur-md text-left">
      {/* Interactive pill switcher */}
      <div
        role="tablist"
        aria-label="Explore VividhEdu capabilities"
        className="grid grid-cols-3 gap-1.5 rounded-2xl bg-surface p-1.5 border border-line/10"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isSelected = tab.id === active;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActive(tab.id)}
              className={[
                "flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-[11.5px] font-semibold transition-all",
                isSelected
                  ? "bg-elevated text-ink shadow-xs border border-line/10"
                  : "text-ink-3 hover:text-ink",
              ].join(" ")}
            >
              <Icon size={13} className={isSelected ? "text-accent" : ""} />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active card body */}
      <div className="mt-5">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-surface border border-line/10 px-2.5 py-1 text-[10.5px] font-semibold text-accent">
          <Sparkles size={11} />
          <span>{current.badge}</span>
        </div>

        <h2 className="mt-3 text-[19px] font-bold tracking-tight text-ink leading-snug">
          {current.title}
        </h2>
        <p className="mt-2 text-[13px] text-ink-2 leading-relaxed">
          {current.desc}
        </p>

        <ul className="mt-4 space-y-2.5 border-t border-line/10 pt-4">
          {current.highlights.map((item) => (
            <li key={item} className="flex items-start gap-2 text-[12.5px] text-ink">
              <CheckCircle2 size={14} className="mt-0.5 flex-shrink-0 text-sys-green" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="mt-5 pt-4 border-t border-line/10 flex items-center justify-between gap-3">
          <Link
            href={current.href}
            className="inline-flex items-center gap-1.5 text-[13px] font-bold text-accent hover:underline"
          >
            <span>{current.linkLabel}</span>
            <ArrowRight size={13} />
          </Link>
          <Link
            href="/onboard"
            className="rounded-full bg-surface border border-line/15 px-3.5 py-1.5 text-[11.5px] font-semibold text-ink hover:border-line/30 transition-colors"
          >
            2-Min Career Fit
          </Link>
        </div>
      </div>
    </div>
  );
}
