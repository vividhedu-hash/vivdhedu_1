"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Loader2,
  GraduationCap,
  CheckCircle2,
  ArrowRight,
  Layers,
  BookOpen,
  Sparkles,
} from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Notice } from "@/components/Notice";
import { GuidanceTrigger } from "@/components/GuidanceTrigger";

type Entry = {
  college: string;
  degree: string;
  exam: string;
  admission_probability_pct: number;
  z_score: number;
  tier_badge?: string;
  is_verified?: boolean;
  vintage_year?: number | null;
  source_url?: string | null;
  pruning_reason?: string;
};

type Portfolio = {
  cutoff_data?: string;
  provenance?: { verified_rows: number; unverified_rows: number; note: string };
  portfolio_summary?: Record<string, number>;
  tiers?: Record<string, Entry[]>;
  detail?: { message?: string } | string;
  message?: string;
};

const EXAMS = [
  "JEE Main",
  "JEE Advanced",
  "NEET",
  "BITSAT",
  "CUET",
  "CLAT",
  "MHT-CET",
  "KCET",
];
const CATEGORIES = ["General", "EWS", "OBC-NCL", "SC", "ST", "PwD"];
const RANK_PRESETS = ["5000", "15000", "40000", "85000"];
const BUDGET_PRESETS = [
  { label: "Up to ₹10L", value: "1000000" },
  { label: "Up to ₹20L", value: "2000000" },
  { label: "Up to ₹35L", value: "3500000" },
  { label: "Up to ₹50L+", value: "5000000" },
];

const TIER_ORDER = ["safety", "target", "reach", "hidden_gems", "pruned"] as const;
const TIER_META: Record<
  string,
  { label: string; badgeClass: string; barColor: string; hint: string }
> = {
  safety: {
    label: "Safety",
    badgeClass: "badge-green",
    barColor: "var(--green)",
    hint: "High probability based on recent cutoffs",
  },
  target: {
    label: "Target",
    badgeClass: "badge-blue",
    barColor: "var(--blue)",
    hint: "Competitive fit around your expected rank",
  },
  reach: {
    label: "Reach",
    badgeClass: "badge-amber",
    barColor: "var(--amber)",
    hint: "Aspirational options worth applying to",
  },
  hidden_gems: {
    label: "Hidden Gems",
    badgeClass: "badge-purple",
    barColor: "var(--purple)",
    hint: "Strong value alternatives within budget",
  },
  pruned: {
    label: "Outside Budget / Cutoff",
    badgeClass: "badge-rose",
    barColor: "var(--red)",
    hint: "Excluded by budget or low cutoff odds",
  },
};

export default function AdmissionsPage() {
  const [rank, setRank] = useState("15000");
  const [exam, setExam] = useState("JEE Main");
  const [category, setCategory] = useState("General");
  const [homeState, setHomeState] = useState("Maharashtra");
  const [budget, setBudget] = useState("2000000");
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Portfolio | null>(null);
  const [activeTier, setActiveTier] = useState<string>("all");

  async function evaluate(overrideRank?: string) {
    const rankValue = Number(overrideRank ?? rank);
    setRunning(true);
    setError(null);
    setResult(null);
    setActiveTier("all");
    try {
      const response = await fetch("/api/v2/admissions/portfolio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student_rank: rankValue,
          exam_name: exam,
          category,
          home_state: homeState,
          max_budget_inr: Number(budget),
        }),
      });
      const body = (await response.json()) as Portfolio;
      if (!response.ok) {
        const detail = typeof body.detail === "string" ? body.detail : body.detail?.message;
        throw new Error(detail || body.message || "Could not load cutoff matches right now.");
      }
      setResult(body);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load cutoff matches right now.");
    } finally {
      setRunning(false);
    }
  }

  const visibleTiers = TIER_ORDER.filter((key) => {
    const rows = result?.tiers?.[key] ?? [];
    if (rows.length === 0) return false;
    return activeTier === "all" || activeTier === key;
  });

  return (
    <div className="page-shell">
      <div className="container-xl page-header">
        <PageHeader
          kicker="Admissions Predictor"
          eyebrow={
            <span className="badge badge-purple">
              <GraduationCap size={10} aria-hidden="true" />
              Cutoff &amp; Budget Shortlisting
            </span>
          }
          title="See where your rank &amp; budget land"
          lead="Pick your entrance exam, expected rank, and budget to see realistic Safety, Target, and Reach options — connected directly to ROI and 1:1 guidance."
          actions={
            <GuidanceTrigger
              label="Get 1:1 Admissions Help"
              defaultTrack="1:1 Career & Admissions Mentorship"
              variant="secondary"
              className="btn-secondary"
            />
          }
        />
      </div>

      <main className="container-xl pb-16 space-y-8">
        {/* Clean Interactive Predictor Panel */}
        <form
          className="panel panel-pad space-y-6"
          onSubmit={(event) => {
            event.preventDefault();
            void evaluate();
          }}
        >
          {/* Step 1: Exam Pills */}
          <div>
            <span className="form-label block mb-2">1. Choose your entrance exam</span>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Entrance exam">
              {EXAMS.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={exam === item}
                  onClick={() => setExam(item)}
                  className={[
                    "px-4 py-2 rounded-full text-[12.5px] font-semibold border transition-all",
                    exam === item
                      ? "bg-accent text-white border-accent shadow-xs"
                      : "bg-surface text-ink-2 border-line/10 hover:border-line/25 hover:text-ink",
                  ].join(" ")}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: Rank + Presets + Category */}
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label htmlFor="adm-rank" className="form-label block mb-2">
                2. Expected rank
              </label>
              <input
                id="adm-rank"
                className="form-input w-full text-[14px] font-mono"
                value={rank}
                onChange={(e) => setRank(e.target.value)}
                inputMode="numeric"
                placeholder="e.g. 15000"
                required
              />
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] t-faint mr-1">Quick fill:</span>
                {RANK_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setRank(preset)}
                    className={[
                      "rounded-full px-2.5 py-0.5 text-[11px] font-mono border transition-colors",
                      rank === preset
                        ? "bg-ink text-elevated border-ink"
                        : "bg-surface text-ink-2 border-line/10 hover:border-line/25",
                    ].join(" ")}
                  >
                    #{Number(preset).toLocaleString()}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="form-label block mb-2">3. Category</span>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Category">
                {CATEGORIES.map((item) => (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={category === item}
                    onClick={() => setCategory(item)}
                    className={[
                      "px-3.5 py-2 rounded-xl text-[12px] font-medium border transition-all",
                      category === item
                        ? "bg-ink text-elevated border-ink shadow-xs font-semibold"
                        : "bg-surface text-ink-2 border-line/10 hover:border-line/25 hover:text-ink",
                    ].join(" ")}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Step 3: Home state + Budget presets */}
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label htmlFor="adm-state" className="form-label block mb-2">
                4. Home state
              </label>
              <input
                id="adm-state"
                className="form-input w-full text-[13.5px]"
                value={homeState}
                onChange={(e) => setHomeState(e.target.value)}
                placeholder="e.g. Maharashtra"
                required
              />
            </div>

            <div>
              <label htmlFor="adm-budget" className="form-label block mb-2">
                5. Max total budget (₹ INR)
              </label>
              <input
                id="adm-budget"
                className="form-input w-full text-[13.5px] font-mono"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                inputMode="numeric"
                required
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {BUDGET_PRESETS.map((b) => (
                  <button
                    key={b.value}
                    type="button"
                    onClick={() => setBudget(b.value)}
                    className={[
                      "rounded-full px-2.5 py-0.5 text-[11px] font-medium border transition-colors",
                      budget === b.value
                        ? "bg-ink text-elevated border-ink"
                        : "bg-surface text-ink-2 border-line/10 hover:border-line/25",
                    ].join(" ")}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={running}
              className="btn-primary rounded-full px-7 py-3 text-[14px] font-semibold"
            >
              {running && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {running ? "Finding your matches…" : `See My ${exam} Matches`}
            </button>
            <Link
              href="/onboard"
              className="text-[12.5px] font-semibold text-accent hover:underline inline-flex items-center gap-1"
            >
              Or run the 2-min full Career Finder <ArrowRight size={13} />
            </Link>
          </div>
        </form>

        {error && <Notice tone="error">{error}</Notice>}

        {/* Visual Results Summary & Filter Tabs */}
        {result?.tiers && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {(["safety", "target", "reach", "hidden_gems"] as const).map((tierKey) => {
                const count = result.tiers?.[tierKey]?.length ?? 0;
                const meta = TIER_META[tierKey];
                const selected = activeTier === tierKey;
                return (
                  <button
                    key={tierKey}
                    type="button"
                    onClick={() => setActiveTier(selected ? "all" : tierKey)}
                    className={[
                      "rounded-2xl border p-4 text-left transition-all",
                      selected
                        ? "bg-elevated border-accent shadow-sm"
                        : "bg-elevated border-line/10 hover:border-line/25",
                    ].join(" ")}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`badge ${meta.badgeClass}`}>{meta.label}</span>
                      <span className="font-mono text-xl font-bold t-text">{count}</span>
                    </div>
                    <p className="mt-2 text-[11.5px] t-muted leading-snug">{meta.hint}</p>
                  </button>
                );
              })}
            </div>

            {result.provenance && (
              <div className="px-4 py-3 rounded-xl t-chip border t-border flex flex-wrap items-center justify-between gap-2 text-xs t-muted">
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-sys-green flex-shrink-0" />
                  <span>
                    Showing <strong>{result.provenance.verified_rows}</strong> verified cutoff rows
                    {result.provenance.unverified_rows > 0
                      ? ` and ${result.provenance.unverified_rows} imported estimates`
                      : ""}
                    .
                  </span>
                </span>
                {activeTier !== "all" && (
                  <button
                    type="button"
                    onClick={() => setActiveTier("all")}
                    className="font-semibold text-accent hover:underline"
                  >
                    Show all cohorts
                  </button>
                )}
              </div>
            )}

            {visibleTiers.map((key) => {
              const rows = result.tiers?.[key] ?? [];
              const meta = TIER_META[key];
              return (
                <section key={key} className="panel overflow-hidden">
                  <div className="panel-head flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className={`badge ${meta.badgeClass}`}>{meta.label}</span>
                      <span className="text-[12px] t-muted hidden sm:inline">{meta.hint}</span>
                    </div>
                    <span className="font-mono text-xs t-faint">{rows.length} matches</span>
                  </div>
                  <ul className="divide-y t-divider">
                    {rows.map((row) => {
                      const pct = Math.max(0, Math.min(100, row.admission_probability_pct));
                      return (
                        <li
                          key={`${row.college}-${row.degree}-${row.exam}`}
                          className="px-5 py-4 hover:bg-[var(--bg-hover)] transition-colors"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="font-semibold text-[14.5px] t-text">
                                  {row.college}
                                </h3>
                                {row.is_verified ? (
                                  <span className="badge badge-green">Verified Cutoff</span>
                                ) : (
                                  <span className="badge badge-amber">Estimated</span>
                                )}
                              </div>
                              <p className="t-muted text-[12.5px] mt-1">
                                {row.degree} · {row.exam}
                                {row.vintage_year ? ` · ${row.vintage_year}` : ""}
                                {row.pruning_reason ? ` · ${row.pruning_reason}` : ""}
                              </p>
                            </div>

                            <div className="flex items-center gap-4 sm:min-w-[190px] justify-between sm:justify-end">
                              <div className="w-24">
                                <div className="h-2 rounded-full bg-surface border border-line/10 overflow-hidden">
                                  <div
                                    className="h-full rounded-full"
                                    style={{ width: `${pct}%`, backgroundColor: meta.barColor }}
                                  />
                                </div>
                              </div>
                              <span className="font-mono font-bold text-[15px] text-ink w-12 text-right">
                                {row.admission_probability_pct}%
                              </span>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              );
            })}
          </div>
        )}

        {/* Always-helpful connected linkages strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          {[
            {
              icon: Layers,
              title: "Strengthen Your Profile",
              body: "Build projects and research spikes that improve reach-college odds.",
              href: "/portfolio-builder",
              cta: "Open Portfolio Studio",
            },
            {
              icon: BookOpen,
              title: "Compare Online & Skill Courses",
              body: "Explore accredited online degrees, Gen AI courses & prep tracks.",
              href: "/marketplace",
              cta: "Browse Courses",
            },
            {
              icon: Sparkles,
              title: "Unsure About Your Shortlist?",
              body: "Ask our grounded 1:1 mentor for cutoff, branch, or fee comparisons.",
              href: "/advisor",
              cta: "Ask AI Mentor",
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.title}
                href={card.href}
                className="panel panel-pad group flex flex-col justify-between hover:border-accent/40 transition-all"
              >
                <div>
                  <Icon size={17} className="text-accent mb-2.5" />
                  <h3 className="text-[14px] font-bold t-text group-hover:text-accent transition-colors">
                    {card.title}
                  </h3>
                  <p className="mt-1 text-[12.5px] t-muted leading-relaxed">{card.body}</p>
                </div>
                <div className="mt-4 flex items-center gap-1.5 text-[12px] font-semibold text-accent">
                  <span>{card.cta}</span>
                  <ArrowRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </main>
    </div>
  );
}
