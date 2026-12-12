import type { Metadata } from "next";
import Link from "next/link";
import CollegeCompareTable from "@/components/CollegeCompareTable";
import { CsvExportButton } from "@/components/CsvExportButton";
import { PageHeader } from "@/components/PageHeader";
import { Notice } from "@/components/Notice";
import { GuidanceTrigger } from "@/components/GuidanceTrigger";
import { Scale, Plus, Sparkles, ArrowRight } from "lucide-react";
import { fetchCollegeList } from "../../lib/live-colleges";
import { finiteOrNull } from "../../lib/mock-data";
import type { CollegeDegreeRecord } from "../../lib/mock-data";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Compare Colleges & Programs",
  description:
    "Compare Indian college programmes side-by-side on 20-year NPV, placement consistency, fees and AI risk exposure.",
};

/**
 * Map a live record to the comparison shape.
 *
 * Every derivation here is guarded, and the guards are the point of this
 * page: a programme with no published fee must not be rendered as "0L",
 * i.e. free, and a programme with no measured placement must not show 0%.
 * Null propagates all the way to the table, which draws an em dash for it.
 */
function toCompareItem(r: CollegeDegreeRecord) {
  const costOfDegree = finiteOrNull(r.costs?.totalCostOfDegreeInr);
  const feeLakhs = costOfDegree == null ? null : costOfDegree / 100000;
  const medianRaw = r.salary?.year1?.p50 ?? r.placement?.medianSalaryInr ?? null;
  const salaryLpa =
    finiteOrNull(medianRaw) != null ? finiteOrNull(medianRaw)! / 100000 : null;
  const rateRaw = finiteOrNull(r.placement?.rate);
  const placementPct = rateRaw == null ? null : rateRaw > 1 ? rateRaw : rateRaw * 100;
  const aiRisk = finiteOrNull(r.risk?.aiAutomationProbability);
  const payback =
    feeLakhs != null && salaryLpa != null && salaryLpa > 0
      ? Number((feeLakhs / salaryLpa).toFixed(1))
      : null;
  const npv =
    salaryLpa == null ? null : Number((salaryLpa * 8.5 - (feeLakhs ?? 0)).toFixed(1));

  return {
    id: r.id,
    name: r.degree.name,
    college: r.college.name,
    tier: String(r.college.tier),
    fee_lakhs: feeLakhs == null ? null : Number(feeLakhs.toFixed(1)),
    placement_rate_pct: placementPct == null ? null : Number(placementPct.toFixed(1)),
    median_salary_lpa: salaryLpa == null ? null : Number(salaryLpa.toFixed(1)),
    ai_risk_pct: aiRisk == null ? null : Number(aiRisk.toFixed(1)),
    payback_years: payback,
    npv_20yr_lakhs: npv,
  };
}

export default async function ComparePage() {
  let programs: ReturnType<typeof toCompareItem>[] = [];
  let isLive = false;
  // Distinguishes "the index is down" from "we are showing the demo dataset".
  // The lead paragraph below already handles the down case; without this the
  // page could not tell the reader that the rows on screen, if any, are seed
  // data rather than a real index.
  let isSeed = false;

  try {
    const listed = await fetchCollegeList({
      per_page: 4,
      sort_by: "compositeScore",
    });
    programs = listed.data.map(toCompareItem);
    isLive = listed.source === "database";
    isSeed = listed.source === "mock";
  } catch {
    // The index is unreachable. The table renders its own empty state rather
    // than being given substitute rows.
  }

  return (
    <div className="page-shell">
      <div className="container-xl page-header">
        <PageHeader
          kicker="Side-by-Side Comparison"
          eyebrow={
            <span className="badge badge-teal">
              <Scale size={10} aria-hidden="true" />
              Fees · Placement · Payback · AI Risk
            </span>
          }
          title="Compare colleges &amp; programmes"
          lead={
            isLive
              ? "Compare fees, placement consistency, 20-year NPV, and AI risk side-by-side before you commit."
              : "Compare top programs side-by-side, export data, or launch your personalized 2-minute comparison."
          }
          actions={
            <>
              <GuidanceTrigger
                label="Ask Advisor to Compare"
                defaultTrack="Online Degree (MBA, MCA, BBA, BCA, M.Sc)"
                variant="primary"
                className="btn-accent px-5 py-2.5 text-[13px] font-semibold rounded-full inline-flex items-center gap-2"
              />
              <Link href="/explore" className="btn-secondary inline-flex items-center gap-2">
                <Plus size={14} aria-hidden="true" />
                Browse programmes
              </Link>
              <CsvExportButton />
            </>
          }
        />

        {isSeed && (
          <Notice tone="warn" title="Showing sample comparison data" className="mt-5">
            Live index could not be reached right now, so sample records are shown for preview.
          </Notice>
        )}

        <div className="mt-7">
          <CollegeCompareTable programs={programs} />
        </div>
      </div>

      <div className="container-xl page-section-tight">
        <div className="panel panel-pad-lg flex flex-col items-center justify-between gap-5 md:flex-row">
          <div className="text-center md:text-left">
            <h2 className="flex items-center justify-center gap-2 text-[16px] font-bold t-text md:justify-start">
              <Sparkles size={15} style={{ color: "var(--accent)" }} aria-hidden="true" />
              Want these judged against your own constraints?
            </h2>
            <p className="mt-1.5 text-[13px] leading-relaxed t-muted">
              {BRAND.name} scores each programme against your budget and risk
              tolerance, rather than against an average student.
            </p>
          </div>
          <Link
            href="/onboard"
            className="btn-primary inline-flex flex-shrink-0 items-center gap-2"
          >
            Run my comparison
            <ArrowRight size={13} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
