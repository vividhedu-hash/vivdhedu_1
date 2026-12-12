"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  GitCompareArrows,
  Plus,
  ShieldCheck,
  Trash2,
  Wallet,
} from "lucide-react";
import type { UnifiedCatalogItem } from "@/lib/catalog";
import { useShortlist } from "./ShortlistContext";
import { useEnquiry } from "./EnquiryContext";

function fmtFee(val: number | null): string {
  if (val === null || !Number.isFinite(val)) return "On enquiry";
  if (val === 0) return "Free / Tuition-exempt";
  if (val >= 100000) return `₹${(val / 100000).toFixed(2)}L`;
  return `₹${Math.round(val).toLocaleString("en-IN")}`;
}

export function CompareClient({
  catalogItems,
  sourceState,
}: {
  catalogItems: UnifiedCatalogItem[];
  sourceState: "database" | "mock" | "unavailable";
}) {
  const { compareIds, toggleCompare, clearCompare } = useShortlist();
  const { openEnquiry } = useEnquiry();

  // Default to shortlisted compare IDs, or top 3 distinct programmes/courses when empty
  const selectedItems = useMemo(() => {
    if (compareIds.length > 0) {
      const matched = compareIds
        .map((id) => catalogItems.find((c) => c.id === id))
        .filter((x): x is UnifiedCatalogItem => Boolean(x));
      if (matched.length > 0) return matched;
    }
    return catalogItems.slice(0, 3);
  }, [compareIds, catalogItems]);

  const [addSelection, setAddSelection] = useState("");

  // Education Loan Calculator State (#loan-calculator)
  const [loanPrincipal, setLoanPrincipal] = useState<number>(800000);
  const [interestRate, setInterestRate] = useState<number>(9.5);
  const [loanTenureYears, setLoanTenureYears] = useState<number>(7);
  const [moratoriumMonths, setMoratoriumMonths] = useState<number>(12);

  const calc = useMemo(() => {
    const P = Math.max(0, loanPrincipal);
    const r = Math.max(0.1, interestRate) / 100 / 12;
    const n = Math.max(1, loanTenureYears * 12);
    const simpleMoratoriumInterest = P * r * moratoriumMonths;
    const adjustedP = P + simpleMoratoriumInterest;
    const pow = Math.pow(1 + r, n);
    const monthlyEmi = P > 0 ? Math.round((adjustedP * r * pow) / (pow - 1)) : 0;
    const totalPayable = monthlyEmi * n;
    const totalInterest = Math.max(0, totalPayable - P);
    // Comfort threshold: EMI should ideally stay under ~25% of gross monthly pay
    const suggestedAnnualGross = monthlyEmi > 0 ? Math.round((monthlyEmi / 0.25) * 12) : 0;
    return {
      monthlyEmi,
      totalPayable,
      totalInterest,
      suggestedAnnualGross,
    };
  }, [loanPrincipal, interestRate, loanTenureYears, moratoriumMonths]);

  const addOptions = useMemo(
    () => catalogItems.filter((item) => !selectedItems.some((s) => s.id === item.id)),
    [catalogItems, selectedItems],
  );

  const handleAddItem = () => {
    if (!addSelection) return;
    const item = catalogItems.find((i) => i.id === addSelection);
    if (!item) return;
    // If the user is still viewing the default fallback preview (compareIds empty), seed defaults minus extra slot cleanly
    if (compareIds.length === 0) {
      for (const def of selectedItems.slice(0, 2)) {
        toggleCompare({
          id: def.id,
          kind: def.kind,
          title: def.shortTitle,
          subtitle: def.institution,
          href: `/courses/${encodeURIComponent(def.slug)}`,
        });
      }
    }
    toggleCompare({
      id: item.id,
      kind: item.kind,
      title: item.shortTitle,
      subtitle: item.institution,
      href: `/courses/${encodeURIComponent(item.slug)}`,
    });
    setAddSelection("");
  };

  return (
    <div className="t-bg t-text pb-20">
      {/* Header Banner */}
      <section className="border-b border-[var(--border)] bg-[var(--bg-surface)]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <span className="eyebrow">Side-by-Side Comparison</span>
              <h1 className="mt-1 text-3xl font-extrabold tracking-tight t-text sm:text-4xl">
                Compare Courses, Universities & Costs
              </h1>
              <p className="mt-2 text-sm leading-relaxed t-muted">
                Evaluate fees, duration, mode, recognition and expected outcomes across up to 4
                courses or degree programmes before deciding.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <a href="#loan-calculator" className="btn-secondary text-xs px-4 py-2.5">
                <Wallet size={14} className="t-accent" />
                Education Loan Calculator
              </a>
              <Link href="/marketplace" className="btn-primary text-xs px-4 py-2.5">
                Browse All Courses
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          {/* Add Course to Compare Strip */}
          {catalogItems.length > 0 && (
            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5">
              <div className="flex items-center gap-2 text-xs font-bold t-text">
                <GitCompareArrows size={16} className="t-accent" />
                <span>
                  {compareIds.length > 0
                    ? `Your Selected List (${selectedItems.length}/4)`
                    : `Sample Comparison (${selectedItems.length}/4 — add yours)`}
                </span>
              </div>
              <div className="flex flex-1 min-w-[240px] items-center gap-2">
                <select
                  aria-label="Choose a course or degree to add to comparison"
                  value={addSelection}
                  onChange={(e) => setAddSelection(e.target.value)}
                  className="form-input text-xs flex-1"
                >
                  <option value="">Select a course or programme to add…</option>
                  {addOptions.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.shortTitle} — {opt.institutionShort} ({fmtFee(opt.totalFeeInr)})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleAddItem}
                  disabled={!addSelection || selectedItems.length >= 4}
                  className="btn-primary text-xs px-4 py-2.5 shrink-0 disabled:opacity-40"
                >
                  <Plus size={14} />
                  Add
                </button>
              </div>
              {compareIds.length > 0 && (
                <button
                  type="button"
                  onClick={clearCompare}
                  className="btn-ghost text-xs px-3 py-2 text-[var(--red)]"
                >
                  <Trash2 size={13} />
                  Clear Selection
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Comparison Matrix */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-12">
        {sourceState === "unavailable" || selectedItems.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-10 text-center space-y-3">
            <p className="text-base font-bold t-text">
              {sourceState === "unavailable"
                ? "Course catalogue unavailable for comparison"
                : "No programmes selected for comparison"}
            </p>
            <p className="text-xs t-muted max-w-md mx-auto">
              Visit the Course Marketplace and click the compare button on up to 4 courses or degrees.
            </p>
            <Link href="/marketplace" className="inline-flex btn-primary text-xs px-5 py-2.5">
              Browse Courses to Compare
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] shadow-sm">
            <table className="w-full min-w-[680px] text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--bg-surface)]">
                  <th className="p-4 w-48 font-bold uppercase tracking-wider text-[11px] t-muted align-top">
                    Dimension
                  </th>
                  {selectedItems.map((item) => (
                    <th key={item.id} className="p-4 align-top min-w-[210px]">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="inline-block rounded-full bg-[var(--accent-dim)] px-2 py-0.5 text-[10px] font-bold t-accent">
                            {item.level}
                          </span>
                          <Link
                            href={`/courses/${encodeURIComponent(item.slug)}`}
                            className="mt-1.5 block text-sm font-bold leading-snug t-text hover:t-accent"
                          >
                            {item.shortTitle}
                          </Link>
                          <p className="mt-0.5 text-[11px] font-medium t-muted">
                            {item.institution}
                          </p>
                        </div>
                        {compareIds.includes(item.id) && (
                          <button
                            type="button"
                            onClick={() =>
                              toggleCompare({
                                id: item.id,
                                kind: item.kind,
                                title: item.shortTitle,
                                subtitle: item.institution,
                                href: `/courses/${encodeURIComponent(item.slug)}`,
                              })
                            }
                            aria-label={`Remove ${item.shortTitle} from comparison`}
                            className="rounded-lg p-1 t-muted hover:text-[var(--red)]"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                <tr>
                  <td className="p-4 font-semibold t-muted">Total Fee</td>
                  {selectedItems.map((item) => (
                    <td key={item.id} className="p-4 font-extrabold text-sm t-text">
                      <div className="flex flex-col gap-1">
                        <span>{fmtFee(item.totalFeeInr)}</span>
                        {item.totalFeeInr && item.totalFeeInr > 0 && (
                          <button
                            type="button"
                            onClick={() => setLoanPrincipal(Math.round(item.totalFeeInr! * 0.8))}
                            className="text-left text-[11px] font-semibold t-accent hover:underline"
                          >
                            Model 80% Loan EMI ↓
                          </button>
                        )}
                      </div>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold t-muted">Duration</td>
                  {selectedItems.map((item) => (
                    <td key={item.id} className="p-4 font-semibold t-text">
                      {item.durationLabel}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold t-muted">Learning Mode & Location</td>
                  {selectedItems.map((item) => (
                    <td key={item.id} className="p-4 t-text">
                      <strong>{item.mode}</strong> · {item.location || "Online"}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold t-muted">Recognition / Accreditation</td>
                  {selectedItems.map((item) => (
                    <td key={item.id} className="p-4 t-text">
                      <span className="inline-flex items-center gap-1 font-medium">
                        <ShieldCheck size={13} className="text-[var(--green)]" />
                        {item.accreditationLabel || "Verified Source"}
                      </span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold t-muted">Median Outcome (Where Recorded)</td>
                  {selectedItems.map((item) => (
                    <td key={item.id} className="p-4 font-semibold t-text">
                      {item.medianSalaryInr !== null
                        ? `₹${(item.medianSalaryInr / 100000).toFixed(1)} LPA`
                        : "Not recorded"}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold t-muted">AI Career Resilience</td>
                  {selectedItems.map((item) => (
                    <td key={item.id} className="p-4 font-bold text-[var(--green)]">
                      {item.aiResilienceScore !== null ? `${item.aiResilienceScore}/100` : "—"}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold t-muted">Key Specialisations</td>
                  {selectedItems.map((item) => (
                    <td key={item.id} className="p-4">
                      <div className="flex flex-wrap gap-1">
                        {item.specialisations.slice(0, 3).map((sp) => (
                          <span
                            key={sp}
                            className="rounded-md bg-[var(--bg-chip)] px-2 py-0.5 text-[11px] t-muted"
                          >
                            {sp}
                          </span>
                        ))}
                      </div>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold t-muted">Next Steps</td>
                  {selectedItems.map((item) => (
                    <td key={item.id} className="p-4 space-y-2">
                      <button
                        type="button"
                        onClick={() =>
                          openEnquiry({
                            courseName: item.title,
                            universityName: item.institution,
                            intent: "course_enquiry",
                            source: `compare_${item.id}`,
                          })
                        }
                        className="btn-primary w-full justify-center py-2 text-xs font-semibold"
                      >
                        Enquire Now
                      </button>
                      <Link
                        href={`/courses/${encodeURIComponent(item.slug)}`}
                        className="btn-secondary w-full justify-center py-1.5 text-xs"
                      >
                        View Course Details
                      </Link>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {/* Education Loan & EMI Calculator */}
        <div
          id="loan-calculator"
          className="rounded-3xl border border-[var(--border)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-6"
        >
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end justify-between">
            <div>
              <span className="eyebrow">Affordability & Financing Tool</span>
              <h2 className="mt-1 text-2xl font-bold t-text flex items-center gap-2">
                <Calculator size={20} className="t-accent" />
                Education Loan & EMI Calculator
              </h2>
              <p className="mt-1 text-xs t-muted max-w-2xl">
                Estimate monthly repayments, moratorium interest accrual and the post-study income
                threshold needed to stay financially comfortable.
              </p>
            </div>
            <Link href="/analyze" className="btn-secondary text-xs px-4 py-2 shrink-0">
              Open Full ROI Modeler →
            </Link>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Inputs */}
            <div className="lg:col-span-7 grid gap-5 sm:grid-cols-2 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 text-xs">
              <div>
                <div className="flex justify-between mb-1.5">
                  <label htmlFor="loan-amt" className="form-label !mb-0">
                    Loan Principal (INR)
                  </label>
                  <span className="font-bold t-text">
                    ₹{loanPrincipal.toLocaleString("en-IN")}
                  </span>
                </div>
                <input
                  id="loan-amt"
                  type="range"
                  min={50000}
                  max={5000000}
                  step={50000}
                  value={loanPrincipal}
                  onChange={(e) => setLoanPrincipal(Number(e.target.value))}
                  className="w-full accent-[var(--accent)]"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1.5">
                  <label htmlFor="loan-rate" className="form-label !mb-0">
                    Interest Rate (% p.a.)
                  </label>
                  <span className="font-bold t-text">{interestRate.toFixed(1)}%</span>
                </div>
                <input
                  id="loan-rate"
                  type="range"
                  min={7}
                  max={14}
                  step={0.5}
                  value={interestRate}
                  onChange={(e) => setInterestRate(Number(e.target.value))}
                  className="w-full accent-[var(--accent)]"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1.5">
                  <label htmlFor="loan-tenure" className="form-label !mb-0">
                    Repayment Tenure
                  </label>
                  <span className="font-bold t-text">{loanTenureYears} years</span>
                </div>
                <input
                  id="loan-tenure"
                  type="range"
                  min={2}
                  max={15}
                  step={1}
                  value={loanTenureYears}
                  onChange={(e) => setLoanTenureYears(Number(e.target.value))}
                  className="w-full accent-[var(--accent)]"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1.5">
                  <label htmlFor="loan-mor" className="form-label !mb-0">
                    Study Moratorium
                  </label>
                  <span className="font-bold t-text">{moratoriumMonths} months</span>
                </div>
                <input
                  id="loan-mor"
                  type="range"
                  min={0}
                  max={48}
                  step={6}
                  value={moratoriumMonths}
                  onChange={(e) => setMoratoriumMonths(Number(e.target.value))}
                  className="w-full accent-[var(--accent)]"
                />
              </div>
            </div>

            {/* Live Calculation Readout */}
            <div className="lg:col-span-5 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 flex flex-col justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider t-faint">
                  Estimated Monthly EMI (Post-Moratorium)
                </p>
                <p className="mt-1 text-3xl font-extrabold t-accent">
                  ₹{calc.monthlyEmi.toLocaleString("en-IN")}
                  <span className="text-sm font-medium t-muted"> / month</span>
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 border-y border-[var(--border-subtle)] py-3 text-xs">
                <div>
                  <span className="block t-faint">Total Interest</span>
                  <span className="font-bold t-text">
                    ₹{calc.totalInterest.toLocaleString("en-IN")}
                  </span>
                </div>
                <div>
                  <span className="block t-faint">Total Repayment</span>
                  <span className="font-bold t-text">
                    ₹{calc.totalPayable.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              <div className="text-xs space-y-1">
                <p className="flex items-center gap-1.5 font-semibold t-text">
                  <CheckCircle2 size={14} className="text-[var(--green)]" />
                  Comfort Starting Pay: ₹{(calc.suggestedAnnualGross / 100000).toFixed(1)} LPA+
                </p>
                <p className="text-[11px] t-muted">
                  Keeping annual EMIs under 25% of starting pay maintains healthy personal cashflow.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
