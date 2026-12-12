import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Compass,
  FileText,
  GraduationCap,
  HelpCircle,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
import { GuidanceTrigger } from "@/components/GuidanceTrigger";

export const metadata: Metadata = {
  title: "Resources, Education Guides, Scholarships & FAQs",
  description:
    "Explore practical education guides, admission checklists, scholarship planning, career insights and frequently asked questions on VividhEdu.",
};

const EDUCATION_GUIDES = [
  {
    title: "Online Degree vs On-Campus Degree: What Actually Matters",
    summary:
      "How to evaluate UGC/statutory entitlements, peer network trade-offs, total out-of-pocket cost, and working-professional flexibility before enrolling.",
    actionLabel: "Compare Online & Campus Courses",
    href: "/marketplace",
  },
  {
    title: "Choosing Between a Full Degree and Short-Term Certifications",
    summary:
      "When a focused technical credential (Cloud, Deep Learning, Data Engineering) closes skill gaps faster vs when an accredited degree is essential.",
    actionLabel: "Open Skill Gap Matcher",
    href: "/marketplace?tab=recommendations",
  },
  {
    title: "Evaluating Total Fee Structures Without Surprises",
    summary:
      "Separate tuition from hostel/living expenses, exam charges, opportunity cost and loan interest accrual across multi-year programmes.",
    actionLabel: "Calculate 20-Year ROI",
    href: "/analyze",
  },
];

const ADMISSION_GUIDES = [
  {
    step: "01",
    title: "Build a Balanced Safety / Target / Reach Shortlist",
    detail:
      "Avoid putting every application on unpredictable single-cutoff programmes. Balance aspirational choices with reliable safety institutions inside budget.",
    href: "/admissions",
    cta: "Run Cutoff Odds Checker",
  },
  {
    step: "02",
    title: "Verify Institutional Recognition Before Paying Deposits",
    detail:
      "Confirm NIRF ranking entries, recorded NAAC grades, official domain links and state-level statutory notices directly before transferring admission fees.",
    href: "/universities",
    cta: "Explore University Directory",
  },
  {
    step: "03",
    title: "Document & Portfolio Readiness Checklist",
    detail:
      "Organise academic transcripts, category certificates where applicable, entrance rank cards and verifiable project/research milestones well ahead of rounds.",
    href: "/portfolio-builder",
    cta: "Open Portfolio Studio",
  },
];

const SCHOLARSHIPS_POINTS = [
  {
    title: "Merit & Need-Based Institutional Waivers",
    detail:
      "Central institutes (IITs, NITs) and leading private universities frequently offer income-linked tuition remission or merit scholarships based on entrance rank.",
  },
  {
    title: "Government Portals & State Fee Reimbursement",
    detail:
      "Check the National Scholarship Portal (NSP) and respective State Technical Education portals early in the admission cycle for verified central/state schemes.",
  },
  {
    title: "Education Loan Comfort Thresholds",
    detail:
      "Test whether post-study loan EMIs stay under ~25% of expected starting net salary before finalizing high-tuition borrowing.",
  },
];

const ARTICLES = [
  {
    tag: "Careers & AI",
    title: "How Emerging Technologies Are Shifting Early-Career Skill Demand",
    excerpt:
      "Routine code drafting and manual reporting face rising automation, while distributed systems architecture, clinical practice, hardware and product judgment remain resilient.",
    href: "/job-security",
    cta: "Explore AI Career Resilience",
  },
  {
    tag: "Decision Strategy",
    title: "Why Brochure 'Average Packages' Mislead — And What to Compare Instead",
    excerpt:
      "Focus on total programme cost, duration, median vs downside range where measured, and direct curriculum alignment with your chosen role.",
    href: "/compare",
    cta: "Open Course Comparison",
  },
  {
    tag: "Global Pathways",
    title: "Weighing Zero-Tuition European Master's vs US STEM OPT Programmes",
    excerpt:
      "Compare tuition savings in Germany against higher tech ceiling and H-1B lottery visa retention risks in the US using city-level tax & rent data.",
    href: "/global",
    cta: "Compare Study Abroad ROI",
  },
];

const RESOURCE_FAQS = [
  {
    q: "Is VividhEdu free to browse?",
    a: "Yes. Course discovery, university profiles, comparison tables, EMI calculators and guidance requests are freely accessible without mandatory sign-up.",
  },
  {
    q: "Where does VividhEdu source institution and course information?",
    a: "Institutional records come from public disclosures such as NIRF alongside official university and certification provider catalogues. Any missing metric is marked explicitly rather than estimated.",
  },
  {
    q: "Does VividhEdu handle direct college admissions or collect tuition fees?",
    a: "No. VividhEdu provides course discovery, comparison tools and assisted enquiry support so you make informed decisions and apply cleanly through official channels.",
  },
  {
    q: "How does Career Finder recommend courses?",
    a: "Career Finder evaluates your academic background, budget comfort, skill interests and goals to match you against relevant degrees, certifications and institutions.",
  },
];

export default function ResourcesPage() {
  return (
    <div className="t-bg t-text pb-20">
      {/* Header */}
      <section className="border-b border-[var(--border)] bg-[var(--bg-surface)]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-5">
          <div className="max-w-3xl">
            <span className="eyebrow">Student Knowledge Hub</span>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight t-text sm:text-4xl">
              Education Guides, Admissions, Scholarships & FAQs
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed t-muted sm:text-base">
              Clear, unbiased frameworks to evaluate courses, plan admissions, compare financing
              options and verify institutional credentials.
            </p>
          </div>

          {/* Anchor Pills */}
          <div className="flex flex-wrap gap-2 text-xs">
            {[
              { id: "education-guides", label: "Education Guides" },
              { id: "admission-guides", label: "Admission Guides" },
              { id: "scholarships", label: "Scholarships & Loans" },
              { id: "articles", label: "Articles & Insights" },
              { id: "faqs", label: "FAQs" },
            ].map((tab) => (
              <a
                key={tab.id}
                href={`#${tab.id}`}
                className="rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-1.5 font-semibold t-text hover:border-[var(--accent)] hover:t-accent transition-colors"
              >
                {tab.label}
              </a>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-16">
        {/* 1. Education Guides */}
        <section id="education-guides" className="scroll-mt-24 space-y-6">
          <div className="flex items-center gap-2.5">
            <BookOpen size={20} className="t-accent" />
            <h2 className="text-2xl font-bold t-text">Education Guides</h2>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {EDUCATION_GUIDES.map((g) => (
              <div
                key={g.title}
                className="marketplace-card p-6 flex flex-col justify-between gap-4"
              >
                <div>
                  <h3 className="text-base font-bold t-text">{g.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed t-muted">{g.summary}</p>
                </div>
                <Link
                  href={g.href}
                  className="inline-flex items-center gap-1 text-xs font-semibold t-accent hover:underline"
                >
                  {g.actionLabel} <ArrowRight size={13} />
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* 2. Admission Guides */}
        <section id="admission-guides" className="scroll-mt-24 space-y-6">
          <div className="flex items-center gap-2.5">
            <GraduationCap size={20} className="t-accent" />
            <h2 className="text-2xl font-bold t-text">Admission & Shortlisting Guides</h2>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {ADMISSION_GUIDES.map((ag) => (
              <div
                key={ag.step}
                className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 flex flex-col justify-between gap-4"
              >
                <div>
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--accent)] text-xs font-bold text-white">
                    {ag.step}
                  </span>
                  <h3 className="mt-3 text-base font-bold t-text">{ag.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed t-muted">{ag.detail}</p>
                </div>
                <Link
                  href={ag.href}
                  className="inline-flex items-center gap-1 text-xs font-semibold t-accent hover:underline"
                >
                  {ag.cta} <ArrowRight size={13} />
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Scholarships & Education Financing */}
        <section
          id="scholarships"
          className="scroll-mt-24 rounded-3xl border border-[var(--border)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-6"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <Award size={20} className="t-accent" />
              <h2 className="text-2xl font-bold t-text">Scholarships & Education Financing</h2>
            </div>
            <Link
              href="/compare#loan-calculator"
              className="btn-primary text-xs px-4 py-2 shrink-0"
            >
              <Wallet size={14} />
              Open Education Loan Calculator
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {SCHOLARSHIPS_POINTS.map((sp) => (
              <div
                key={sp.title}
                className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5"
              >
                <h3 className="text-sm font-bold t-text">{sp.title}</h3>
                <p className="mt-2 text-xs leading-relaxed t-muted">{sp.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Articles & Insights */}
        <section id="articles" className="scroll-mt-24 space-y-6">
          <div className="flex items-center gap-2.5">
            <FileText size={20} className="t-accent" />
            <h2 className="text-2xl font-bold t-text">Articles & Analytical Insights</h2>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {ARTICLES.map((art) => (
              <article
                key={art.title}
                className="marketplace-card p-6 flex flex-col justify-between gap-4"
              >
                <div>
                  <span className="inline-block rounded-full bg-[var(--accent-dim)] px-2.5 py-0.5 text-[11px] font-semibold t-accent">
                    {art.tag}
                  </span>
                  <h3 className="mt-3 text-base font-bold t-text">{art.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed t-muted">{art.excerpt}</p>
                </div>
                <Link
                  href={art.href}
                  className="inline-flex items-center gap-1 text-xs font-semibold t-accent hover:underline"
                >
                  {art.cta} <ArrowRight size={13} />
                </Link>
              </article>
            ))}
          </div>
        </section>

        {/* 5. FAQs & Advisor CTA */}
        <section id="faqs" className="scroll-mt-24 space-y-6">
          <div className="flex items-center gap-2.5">
            <HelpCircle size={20} className="t-accent" />
            <h2 className="text-2xl font-bold t-text">Frequently Asked Questions</h2>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {RESOURCE_FAQS.map((f) => (
              <div
                key={f.q}
                className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 space-y-2"
              >
                <h3 className="text-sm font-bold t-text">{f.q}</h3>
                <p className="text-xs leading-relaxed t-muted">{f.a}</p>
              </div>
            ))}
          </div>

          <div className="rounded-3xl border border-[var(--border)] bg-[var(--bg-surface)] p-8 text-center space-y-4">
            <Sparkles size={22} className="mx-auto t-accent" />
            <h3 className="text-xl font-bold t-text">Still weighing your options?</h3>
            <p className="text-xs t-muted max-w-lg mx-auto">
              Use Career Finder for instant tailored matches or speak with a human education advisor.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/onboard" className="btn-secondary text-xs px-5 py-2.5">
                <Compass size={14} />
                Run Career Finder
              </Link>
              <GuidanceTrigger label="Talk to an Advisor" />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
