import type { Metadata } from "next";
import Link from "next/link";
import { Shield, BookOpen, ArrowRight, Sparkles, Users } from "lucide-react";
import { AIModeStudio } from "@/components/AIModeStudio";
import { PageHeader } from "@/components/PageHeader";
import { GuidanceTrigger } from "@/components/GuidanceTrigger";

export const metadata: Metadata = {
  title: "AI Mode — grounded search",
  description:
    "Ask an India higher-education question and get an answer grounded in live web sources, with every citation shown. Nothing is asserted that a source does not support.",
};

/**
 * Worked questions.
 *
 * These are questions a student would actually ask, not marketing copy, and
 * none of them is presented as having been answered — the page ships with the
 * engine unconnected, so any phrasing that implied a stored result would be a
 * claim about a capability that is not currently reachable. Each is a prompt
 * the user can run, not an excerpt from a run.
 */
const EXAMPLE_QUESTIONS = [
  "Online MBA vs Executive MBA: which gives better 5-year payback for a working pro?",
  "How does AI automation risk differ between CA and CFA + Finance career paths?",
  "Is a ₹22L private engineering degree worth it vs an NIT seat at ₹6L?",
  "Which Gen AI & cloud certifications add the highest salary uplift right now?",
  "How does Germany zero-tuition MS compare to US STEM master's on a ₹40L budget?",
];

export default function AdvisorPage({
  searchParams,
}: {
  searchParams: { token?: string };
}) {
  return (
    <div className="page-shell">
      <div className="container-xl page-header">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_310px]">
          {/* ── Main ─────────────────────────────────────────────── */}
          <div className="min-w-0">
            <PageHeader
              kicker="1:1 AI Mentor"
              eyebrow={
                <span className="badge badge-purple">
                  <Sparkles size={10} aria-hidden="true" />
                  Live citations · Zero paid bias
                </span>
              }
              title={
                <>
                  Ask anything about courses,
                  <br />
                  degrees &amp; careers.
                </>
              }
              lead="Get instant, source-backed answers comparing online MBAs, skill courses, college ROI, admissions cutoffs, and study abroad pathways."
              actions={
                <GuidanceTrigger
                  label="Talk to a Human Advisor"
                  defaultTrack="1:1 Career & Admissions Mentorship"
                  variant="secondary"
                  className="btn-secondary"
                />
              }
            />

            <div className="mt-8">
              <AIModeStudio initialToken={searchParams.token} />
            </div>
          </div>

          {/* ── Sidebar ──────────────────────────────────────────── */}
          <aside className="space-y-4 lg:sticky lg:top-[74px]">
            <div className="panel">
              <div className="panel-head">
                <span className="panel-title flex items-center gap-2">
                  <Users size={12} aria-hidden="true" />
                  1:1 Human Counselling
                </span>
              </div>
              <div className="panel-pad-sm">
                <p className="text-[12.5px] leading-relaxed t-muted">
                  Want a real advisor to help shortlist online courses, degrees,
                  EMI options, or your admissions portfolio?
                </p>
                <div className="mt-3.5">
                  <GuidanceTrigger
                    label="Book Free 1:1 Call"
                    defaultTrack="1:1 Career & Admissions Mentorship"
                    variant="primary"
                    className="btn-accent w-full justify-center py-2 text-[12.5px] font-semibold rounded-full inline-flex items-center gap-1.5"
                  />
                </div>
              </div>
            </div>

            <div className="panel">
              <div className="panel-head">
                <span className="panel-title">Personalised Roadmap</span>
              </div>
              <div className="panel-pad-sm">
                <p className="text-[12.5px] leading-relaxed t-muted">
                  Take our 2-minute assessment so guidance adapts to your exact
                  budget, strengths, and career goals.
                </p>
                <Link
                  href="/onboard"
                  className="btn-secondary mt-3.5 inline-flex w-full items-center justify-center gap-2"
                >
                  Get Career Sorted (2 mins)
                  <ArrowRight size={13} aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="panel">
              <div className="panel-head">
                <span className="panel-title flex items-center gap-2">
                  <BookOpen size={12} aria-hidden="true" />
                  Try asking
                </span>
              </div>
              <div className="panel-pad-sm">
                <ul className="space-y-1.5">
                  {EXAMPLE_QUESTIONS.map((q) => (
                    <li
                      key={q}
                      className="border-b py-2 last:border-0"
                      style={{ borderColor: "var(--border-subtle)" }}
                    >
                      <span className="text-[12px] leading-snug t-muted">
                        &ldquo;{q}&rdquo;
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="px-1 flex items-center gap-2 text-[11.5px] t-faint">
              <Shield size={12} />
              <span>Every factual figure links to its live web source.</span>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
