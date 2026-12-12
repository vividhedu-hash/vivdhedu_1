"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

type StageKey =
  | "pg"
  | "tech"
  | "portfolio"
  | "executive"
  | "ug"
  | "global"
  | "doctorate"
  | "skilling";

interface PathwayCard {
  badge: string;
  title: string;
  subtitle: string;
  linkage: string;
  href: string;
  cta: string;
}

const STAGES: Array<{ key: StageKey; label: string; hint: string }> = [
  { key: "pg", label: "PG Courses", hint: "After Graduation" },
  { key: "tech", label: "Gen AI & Tech", hint: "Future-Proof Careers" },
  { key: "portfolio", label: "Portfolio & Mentorship", hint: "VividhEdu Advantage" },
  { key: "executive", label: "Executive & Finance", hint: "Working Pros & CXOs" },
  { key: "ug", label: "UG Courses", hint: "After 12th" },
  { key: "global", label: "Study Abroad", hint: "Pathways & Hybrid" },
  { key: "skilling", label: "Skilling & Exams", hint: "Certs & Admissions" },
  { key: "doctorate", label: "Doctorate / Ph.D.", hint: "Research & Dr. Title" },
];

const CARDS_BY_STAGE: Record<StageKey, PathwayCard[]> = {
  pg: [
    {
      badge: "91+ Specializations",
      title: "Online MBA",
      subtitle: "Compare accredited universities by fees, zero-cost EMI, and 20-year salary payback.",
      linkage: "20-Yr ROI Linked",
      href: "/explore",
      cta: "Compare MBA ROI",
    },
    {
      badge: "Trending",
      title: "Online Global MBA",
      subtitle: "International business curricula evaluated for global career uplift and visa optionality.",
      linkage: "Global NPV Linked",
      href: "/global",
      cta: "Compare Global MBA",
    },
    {
      badge: "High Payback",
      title: "1-Year MBA Online",
      subtitle: "Accelerated management programs priced for opportunity cost and break-even speed.",
      linkage: "Payback Linked",
      href: "/explore",
      cta: "Calculate payback",
    },
    {
      badge: "24+ Specializations",
      title: "Online MCA",
      subtitle: "Master of Computer Applications tracks matched to software, cloud, and AI roles.",
      linkage: "AI-Resilience Linked",
      href: "/marketplace",
      cta: "Match tech tracks",
    },
    {
      badge: "13+ Specializations",
      title: "Online M.Sc & MS Online",
      subtitle: "Data science, analytics, and quantitative STEM master's degrees with salary bands.",
      linkage: "Salary Band Linked",
      href: "/explore",
      cta: "View M.Sc options",
    },
    {
      badge: "Dual Track",
      title: "Online M.Com, MA & Dual MBA",
      subtitle: "Flexible commerce, policy, and dual-specialization degrees with transparent fee clarity.",
      linkage: "EMI & Fit Linked",
      href: "/onboard",
      cta: "Check career fit",
    },
  ],
  tech: [
    {
      badge: "AI-Resilient · 96%",
      title: "GenAI & Agentic AI",
      subtitle: "LLMs, RLHF, PEFT & vector architectures matched directly to your current skill gaps.",
      linkage: "Skill-Gap Linked",
      href: "/marketplace",
      cta: "Match to my gaps",
    },
    {
      badge: "DeepLearning.AI",
      title: "Deep Learning Specialization",
      subtitle: "Neural networks, PyTorch & transformers scored for salary uplift and role alignment.",
      linkage: "Salary Uplift Linked",
      href: "/marketplace",
      cta: "View course & fit",
    },
    {
      badge: "AWS · Google Cloud",
      title: "Cloud Architecture & Data Engineering",
      subtitle: "AWS Solutions Architect, GCP Data Engineer & Databricks certs matched to your budget.",
      linkage: "Budget-Fit Linked",
      href: "/marketplace",
      cta: "Browse cloud certs",
    },
    {
      badge: "Job-Linked",
      title: "AI-Powered Full Stack & DevOps",
      subtitle: "Production web systems, CI/CD, and coding fundamentals paired with portfolio projects.",
      linkage: "Portfolio Linked",
      href: "/portfolio-builder",
      cta: "Pair with portfolio",
    },
  ],
  portfolio: [
    {
      badge: "VividhEdu Exclusive",
      title: "Flagship Portfolio & Spike Studio",
      subtitle: "Turn raw projects and research into X-Y-Z impact bullets and score your Angular Spike.",
      linkage: "Spike Score Linked",
      href: "/portfolio-builder",
      cta: "Open Portfolio Studio",
    },
    {
      badge: "1:1 Guidance",
      title: "Grounded AI & Career Mentor",
      subtitle: "Get instant, citation-backed advice on degrees, courses, and admissions strategy.",
      linkage: "Live Search Linked",
      href: "/advisor",
      cta: "Ask AI Mentor",
    },
    {
      badge: "Research Integrity",
      title: "Predatory Journal & Preprint Check",
      subtitle: "Verify research venues and structure Grade 9–12 or undergrad research milestones.",
      linkage: "Journal Audit Linked",
      href: "/portfolio-builder",
      cta: "Verify journal",
    },
    {
      badge: "2-Min Calibration",
      title: "Adaptive Career & Strength Fit",
      subtitle: "Calibrate your aptitude, risk tolerance, and career ceiling into one clear roadmap.",
      linkage: "Workspace Linked",
      href: "/onboard",
      cta: "Get Career Sorted",
    },
  ],
  executive: [
    {
      badge: "Working Professionals",
      title: "Executive MBA (EMBA)",
      subtitle: "Weekend and online leadership programs modeled against mid-career opportunity cost.",
      linkage: "NPV & Debt Linked",
      href: "/explore",
      cta: "Compare EMBA ROI",
    },
    {
      badge: "AI & Analytics",
      title: "Executive PG in ML & Data Science",
      subtitle: "Transition from engineering or management into applied AI leadership roles.",
      linkage: "Career Path Linked",
      href: "/career-trajectory",
      cta: "See career paths",
    },
    {
      badge: "Finance · CFA",
      title: "CFA Level 1 & Quant Valuation",
      subtitle: "Investment banking, portfolio management, and risk prep with full fee clarity.",
      linkage: "Role Match Linked",
      href: "/marketplace",
      cta: "View finance prep",
    },
  ],
  ug: [
    {
      badge: "32+ Specializations",
      title: "Online BBA & B.Com",
      subtitle: "Undergraduate management and finance degrees compared for total fee and career readiness.",
      linkage: "Fee & ROI Linked",
      href: "/explore",
      cta: "Compare UG degrees",
    },
    {
      badge: "18+ Specializations",
      title: "Online BCA & CS Foundations",
      subtitle: "Undergraduate computing degrees paired with CS50 and practical portfolio capstones.",
      linkage: "Course + Degree Linked",
      href: "/marketplace",
      cta: "Explore tech UG",
    },
    {
      badge: "Flexi Timing",
      title: "B.Tech & M.Tech (Working Pros)",
      subtitle: "Compare AICTE-aligned flexi engineering programs and state/premier campus returns.",
      linkage: "Cutoff & ROI Linked",
      href: "/explore",
      cta: "Compare engineering",
    },
  ],
  global: [
    {
      badge: "Zero-Tuition Arbitrage",
      title: "Germany MS & MBA Pathways",
      subtitle: "TUM, RWTH Aachen & European tracks modeled with EU Blue Card survival & living costs.",
      linkage: "Visa & Tax Linked",
      href: "/global",
      cta: "Compare Germany ROI",
    },
    {
      badge: "STEM OPT · 3-Yr",
      title: "USA Master's & MBA Pathways",
      subtitle: "Purdue, Georgia Tech, CMU & UIUC evaluated for net 20-year wealth after visa odds.",
      linkage: "Visa Survival Linked",
      href: "/global",
      cta: "Compare US ROI",
    },
    {
      badge: "APAC & UK",
      title: "Singapore & UK Hybrid Master's",
      subtitle: "NUS and UK accelerated master's degrees compared head-to-head against Indian Tier-1.",
      linkage: "Cross-Border Linked",
      href: "/global",
      cta: "Explore global index",
    },
  ],
  skilling: [
    {
      badge: "Verified Cutoffs",
      title: "JEE, NEET, BITSAT & CUET Odds",
      subtitle: "Enter your rank, category & state to see Safety, Target, and Reach admission odds.",
      linkage: "Cutoff Table Linked",
      href: "/admissions",
      cta: "Check admission odds",
    },
    {
      badge: "Exam Prep",
      title: "JEE & Duolingo English Test Prep",
      subtitle: "Structured test prep and global language vouchers matched to your target admissions.",
      linkage: "Admissions Linked",
      href: "/marketplace",
      cta: "Browse prep tracks",
    },
    {
      badge: "Bootcamps",
      title: "Software, Data & Product Bootcamps",
      subtitle: "Short-duration skill intensives paired with portfolio deliverables and career tracking.",
      linkage: "Skill-Gap Linked",
      href: "/marketplace",
      cta: "Explore bootcamps",
    },
  ],
  doctorate: [
    {
      badge: "Dr. Title · Working Pros",
      title: "Online Doctor of Business Admin (DBA)",
      subtitle: "Applied executive doctorate tracks for senior leaders and educators.",
      linkage: "Advisor Linked",
      href: "/advisor",
      cta: "Evaluate DBA fit",
    },
    {
      badge: "Education Leadership",
      title: "Online Ed.D. & Integrated MBA + DBA",
      subtitle: "Compare research depth, accreditation, and long-term academic or leadership upside.",
      linkage: "Mentor Linked",
      href: "/advisor",
      cta: "Ask AI mentor",
    },
  ],
};

export function CourseCategoryBrowser() {
  const [activeStage, setActiveStage] = useState<StageKey>("pg");
  const visibleCards = CARDS_BY_STAGE[activeStage];
  const currentStageMeta = STAGES.find((s) => s.key === activeStage) ?? STAGES[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6 items-start">
      {/* Left vertical category rail (EduPartner style) — horizontal pills on mobile */}
      <div
        role="tablist"
        aria-label="Browse courses and degrees by stage"
        className="flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0 lg:bg-elevated lg:border lg:border-line/10 lg:rounded-2xl lg:p-2.5 lg:shadow-xs"
      >
        {STAGES.map((stage) => {
          const isSelected = activeStage === stage.key;
          return (
            <button
              key={stage.key}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveStage(stage.key)}
              className={[
                "flex-shrink-0 text-left px-4 py-2.5 rounded-xl transition-all border lg:border-transparent",
                isSelected
                  ? "bg-accent text-white shadow-xs font-semibold border-accent"
                  : "bg-elevated lg:bg-transparent text-ink-2 border-line/10 hover:bg-surface hover:text-ink",
              ].join(" ")}
            >
              <div className="text-[13px] font-semibold leading-tight">{stage.label}</div>
              <div
                className={[
                  "text-[11px] mt-0.5 hidden lg:block",
                  isSelected ? "text-white/85" : "text-ink-3",
                ].join(" ")}
              >
                {stage.hint}
              </div>
            </button>
          );
        })}
      </div>

      {/* Right crisp card grid */}
      <div>
        <div className="flex items-center justify-between mb-4 px-1">
          <div className="text-[13px] font-semibold text-ink">
            {currentStageMeta.label}{" "}
            <span className="text-ink-3 font-normal">· {currentStageMeta.hint}</span>
          </div>
          <Link
            href="/marketplace"
            className="text-[12px] font-semibold text-accent hover:underline flex items-center gap-1"
          >
            See full catalog <ArrowRight size={12} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {visibleCards.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="group bg-elevated border border-line/10 rounded-2xl p-5 hover:border-accent/40 hover:shadow-md transition-all flex flex-col justify-between shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="inline-flex items-center rounded-full bg-surface border border-line/10 px-2.5 py-0.5 text-[10.5px] font-semibold text-ink-2">
                    {item.badge}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold text-accent">
                    <Sparkles size={10} />
                    {item.linkage}
                  </span>
                </div>
                <h3 className="text-[15.5px] font-bold text-ink group-hover:text-accent transition-colors">
                  {item.title}
                </h3>
                <p className="text-[12.5px] text-ink-2 leading-relaxed mt-1.5">
                  {item.subtitle}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-line/10 flex items-center justify-between text-[12.5px] font-semibold text-accent">
                <span>{item.cta}</span>
                <ArrowRight
                  size={13}
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
