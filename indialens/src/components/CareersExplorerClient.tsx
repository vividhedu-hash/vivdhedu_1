"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Compass,
  Cpu,
  Database,
  GraduationCap,
  HeartPulse,
  Layers,
  LineChart,
  Megaphone,
  Palette,
  Rocket,
  Scale,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import type { UnifiedCatalogItem } from "@/lib/catalog";
import { CourseListingCard } from "./CourseListingCard";
import { useEnquiry } from "./EnquiryContext";

export interface CareerDomainProfile {
  id: string;
  name: string;
  tagline: string;
  overview: string;
  requiredSkills: string[];
  typicalPathways: string[];
  specialisations: string[];
  progression: Array<{ stage: string; roles: string; horizon: string }>;
  aiShiftSummary: string;
  matchingFieldSlugs: string[];
  matchingKeywords: string[];
  iconKey:
    | "briefcase"
    | "finance"
    | "cpu"
    | "layers"
    | "health"
    | "design"
    | "law"
    | "database"
    | "marketing"
    | "rocket";
}

export const CAREER_DOMAINS: CareerDomainProfile[] = [
  {
    id: "business-management",
    name: "Business and Management",
    tagline: "Lead products, strategy, operations and cross-functional teams.",
    overview:
      "Management roles combine analytical problem framing with people leadership, product ownership and P&L accountability across technology, consulting and enterprise firms.",
    requiredSkills: [
      "Product & Business Strategy",
      "Financial Acumen",
      "Stakeholder Communication",
      "SQL & Spreadsheet Modeling",
      "Operations Scaling",
    ],
    typicalPathways: [
      "BBA / B.Com / Engineering Undergraduate -> 2 years work experience -> MBA / PGDM",
      "Online MBA or Executive Management Track for working professionals",
    ],
    specialisations: [
      "Product Management",
      "Strategy & Consulting",
      "Operations & Supply Chain",
      "Business Analytics",
    ],
    progression: [
      { stage: "Entry (0–2 yrs)", roles: "Business Analyst, APM, Management Trainee", horizon: "Foundation" },
      { stage: "Mid (3–6 yrs)", roles: "Product Manager, Strategy Consultant, Ops Lead", horizon: "Ownership" },
      { stage: "Senior (7+ yrs)", roles: "Director, VP Strategy, General Manager", horizon: "Executive" },
    ],
    aiShiftSummary:
      "Routine research summaries and deck drafting are accelerating with AI copilots, placing higher premium on stakeholder judgment, product sense and P&L execution.",
    matchingFieldSlugs: ["management"],
    matchingKeywords: ["mba", "management", "pgdm", "leadership", "strategy"],
    iconKey: "briefcase",
  },
  {
    id: "finance-economics",
    name: "Finance and Economics",
    tagline: "Build expertise in capital markets, valuation, risk and corporate finance.",
    overview:
      "Finance and Economics span corporate financial planning, equity research, investment banking, wealth management and quantitative risk across banks, funds and startups.",
    requiredSkills: [
      "Financial Modeling & Valuation",
      "Accounting & Ratio Analysis",
      "Fixed Income & Portfolio Theory",
      "Macroeconomic Interpretation",
      "Regulatory Compliance",
    ],
    typicalPathways: [
      "B.Com / Economics (Hons) -> CFA / MBA Finance",
      "Certification tracks like CFA Level 1 alongside undergraduate commerce or quantitative degrees",
    ],
    specialisations: [
      "Corporate Finance",
      "Investment Banking",
      "Equity & Credit Research",
      "Quantitative Risk & FinTech",
    ],
    progression: [
      { stage: "Entry (0–2 yrs)", roles: "Financial Analyst, Valuation Associate, Credit Analyst", horizon: "Analysis" },
      { stage: "Mid (3–6 yrs)", roles: "Equity Research Manager, IB Associate, Treasury Lead", horizon: "Advisory" },
      { stage: "Senior (7+ yrs)", roles: "Portfolio Manager, Investment Director, CFO Track", horizon: "Capital Allocation" },
    ],
    aiShiftSummary:
      "Automated spread-sheeting and earnings summarisation allow analysts to shift time toward deal sourcing, downside stress modelling and client trust.",
    matchingFieldSlugs: ["finance", "commerce", "management"],
    matchingKeywords: ["cfa", "finance", "valuation", "commerce", "accounting", "economics"],
    iconKey: "finance",
  },
  {
    id: "technology",
    name: "Technology",
    tagline: "Design software systems, AI applications, cloud architecture and cybersecurity.",
    overview:
      "Software and applied AI careers power every industry, rewarding engineers who combine computer science fundamentals with distributed systems, cloud security and AI integration.",
    requiredSkills: [
      "Data Structures & Algorithms",
      "Distributed Systems & APIs",
      "Cloud Infrastructure (AWS / GCP)",
      "Deep Learning & LLM Tooling",
      "Security & Reliability Engineering",
    ],
    typicalPathways: [
      "B.Tech / B.E. / BCA / MCA in Computer Science",
      "Modular credentials (CS50, Deep Learning, AWS/GCP Architect) to bridge practical portfolio skills",
    ],
    specialisations: [
      "Full-Stack & Backend Systems",
      "AI & Machine Learning",
      "Cloud & DevOps Architecture",
      "Cybersecurity",
    ],
    progression: [
      { stage: "Entry (0–2 yrs)", roles: "Software Engineer, Cloud Associate, Applied ML Engineer", horizon: "Execution" },
      { stage: "Mid (3–6 yrs)", roles: "Senior SWE, Staff Infrastructure Engineer, AI Lead", horizon: "Architecture" },
      { stage: "Senior (7+ yrs)", roles: "Principal Architect, Engineering Manager, CTO Track", horizon: "Systems Vision" },
    ],
    aiShiftSummary:
      "Boilerplate coding and routine QA face heavy automation, while systems architecture, distributed reliability and custom AI deployment remain high-resilience areas.",
    matchingFieldSlugs: ["engineering-cs", "pure-sciences"],
    matchingKeywords: ["cs", "computer", "ai", "aws", "cloud", "deep learning", "llm", "software"],
    iconKey: "cpu",
  },
  {
    id: "engineering",
    name: "Engineering",
    tagline: "Build physical infrastructure, robotics, EVs, semiconductors and energy grids.",
    overview:
      "Core Mechanical, Electrical, Civil and Electronics engineers build hardware products, renewable power systems, automotive platforms, chip fabrication and smart manufacturing.",
    requiredSkills: [
      "CAD, Simulation & Digital Twins",
      "Embedded Systems & Control Theory",
      "Structural / Thermal Mechanics",
      "Hardware Prototyping & Testing",
      "On-Site Project Safety",
    ],
    typicalPathways: [
      "B.Tech / B.E. in Mechanical, Electrical, Civil or ECE -> Core Industry / GATE -> M.Tech / Global MS",
    ],
    specialisations: [
      "EV & Power Systems",
      "VLSI & Semiconductor Design",
      "Robotics & Mechatronics",
      "Sustainable Infrastructure",
    ],
    progression: [
      { stage: "Entry (0–2 yrs)", roles: "Graduate Engineer Trainee, Design Engineer, Test Engineer", horizon: "Core Build" },
      { stage: "Mid (3–6 yrs)", roles: "Senior Systems Engineer, Plant Lead, Project Engineer", horizon: "Integration" },
      { stage: "Senior (7+ yrs)", roles: "Principal Hardware Architect, Chief Engineer", horizon: "Programme Lead" },
    ],
    aiShiftSummary:
      "Physical engineering workflows involving field inspection, hardware-in-the-loop testing and embedded systems remain strongly resilient to pure software automation.",
    matchingFieldSlugs: ["engineering-non-cs", "engineering-cs"],
    matchingKeywords: ["mechanical", "electrical", "civil", "engineering", "automotive", "ece", "jee"],
    iconKey: "layers",
  },
  {
    id: "healthcare",
    name: "Healthcare",
    tagline: "Serve patients across clinical medicine, surgery, public health and bio-R&D.",
    overview:
      "Healthcare careers unite clinical diagnostics, patient care, pharmacology and hospital operations — delivering exceptional job security and high civic impact.",
    requiredSkills: [
      "Clinical Diagnostics & Anatomy",
      "Evidence-Based Treatment Protocols",
      "Patient Empathy & Ethics",
      "Biostatistics & Research Design",
      "Healthcare Operations",
    ],
    typicalPathways: [
      "NEET-UG -> MBBS / Allied Health Sciences -> NEET-PG Residency / Specialisation",
      "M.Sc / B.Tech Biotechnology -> Biopharma R&D or Healthcare Administration",
    ],
    specialisations: [
      "Clinical Medicine & Surgery",
      "Biotechnology & Genetics",
      "Public Health & Epidemiology",
      "Hospital & HealthTech Management",
    ],
    progression: [
      { stage: "Entry (0–3 yrs)", roles: "Intern, Junior Resident, Clinical Research Associate", horizon: "Supervised Care" },
      { stage: "Mid (4–8 yrs)", roles: "Specialist Registrar, Consultant Physician, R&D Lead", horizon: "Specialist" },
      { stage: "Senior (9+ yrs)", roles: "Senior Attending Surgeon, Medical Director", horizon: "Clinical Authority" },
    ],
    aiShiftSummary:
      "Clinical diagnosis copilots assist triage and medical scribing, while licensed hands-on care, emergency procedures and patient counseling remain among the safest careers.",
    matchingFieldSlugs: ["medicine", "pure-sciences"],
    matchingKeywords: ["medicine", "mbbs", "health", "bio", "neet", "clinical"],
    iconKey: "health",
  },
  {
    id: "design",
    name: "Design and Creative Fields",
    tagline: "Shape digital interfaces, industrial products, branding and spatial experiences.",
    overview:
      "Modern design combines human psychology, visual clarity and systems thinking across digital apps, consumer hardware, architecture and service design.",
    requiredSkills: [
      "User Research & Usability Testing",
      "Interaction & Information Architecture",
      "Visual Systems & Typography",
      "Prototyping & Design Systems",
      "Product Storytelling",
    ],
    typicalPathways: [
      "B.Des / M.Des (UCEED / CEED / NID) or Interdisciplinary UG + Product UX Portfolio",
    ],
    specialisations: [
      "Product & UX/UI Design",
      "Industrial & Hardware Design",
      "Spatial & Communication Design",
      "Design Systems Engineering",
    ],
    progression: [
      { stage: "Entry (0–2 yrs)", roles: "Junior UX Designer, Visual Designer, UX Researcher", horizon: "Craft" },
      { stage: "Mid (3–6 yrs)", roles: "Senior Product Designer, Design Lead", horizon: "Product Strategy" },
      { stage: "Senior (7+ yrs)", roles: "Head of Design, Principal Product Strategist", horizon: "Design Direction" },
    ],
    aiShiftSummary:
      "Template wireframing and basic asset generation are faster via AI; careers grounded in ethnographic user research and product synthesis continue to thrive.",
    matchingFieldSlugs: ["design"],
    matchingKeywords: ["design", "ux", "architecture", "b.des", "m.des", "creative"],
    iconKey: "design",
  },
  {
    id: "law",
    name: "Law",
    tagline: "Advise enterprises, represent clients in courts and shape technology policy.",
    overview:
      "Legal careers combine rigorous constitutional reasoning, commercial contract drafting, dispute advocacy and emerging regulatory work in AI, data privacy and competition.",
    requiredSkills: [
      "Legal Research & Case Synthesis",
      "Contract Structuring & Due Diligence",
      "Oral Advocacy & Negotiation",
      "Regulatory Compliance (DPDP / Corporate)",
      "Critical Writing",
    ],
    typicalPathways: [
      "CLAT / AILET -> 5-Year Integrated BA LL.B / BBA LL.B",
      "3-Year LL.B after graduation -> Judicial Services, Litigation or Corporate Firm Practice",
    ],
    specialisations: [
      "Corporate Law & M&A",
      "Litigation & Arbitration",
      "Tech, Data Privacy & IP Law",
      "Public Policy & Constitutional Law",
    ],
    progression: [
      { stage: "Entry (0–2 yrs)", roles: "Associate Advocate, Junior Legal Counsel", horizon: "Drafting & Research" },
      { stage: "Mid (3–6 yrs)", roles: "Senior Associate, In-House Counsel", horizon: "Matter Ownership" },
      { stage: "Senior (7+ yrs)", roles: "Law Firm Partner, General Counsel, Senior Counsel", horizon: "Judgment & Practice" },
    ],
    aiShiftSummary:
      "Document review and standard NDA checks are increasingly AI-assisted; courtroom advocacy, bespoke deal structuring and policy negotiation reward human judgment.",
    matchingFieldSlugs: ["law"],
    matchingKeywords: ["law", "ll.b", "clat", "legal", "nlsiu", "nlu"],
    iconKey: "law",
  },
  {
    id: "data-analytics",
    name: "Data and Analytics",
    tagline: "Turn raw pipelines, experiments and predictive models into decisions.",
    overview:
      "Data professionals build reliable cloud warehouses, run A/B experiments, design BI decision systems and train ML pipelines across every enterprise function.",
    requiredSkills: [
      "SQL, BigQuery & Data Warehousing",
      "Apache Spark, ETL & Streaming",
      "Applied Statistics & Experimentation",
      "Python & Machine Learning Workflows",
      "Executive Decision Visualization",
    ],
    typicalPathways: [
      "STEM / Economics / Statistics Degree + Certified Data Engineering / Analytics Specialisations",
    ],
    specialisations: [
      "Data Engineering & Lakehouse",
      "Product & Growth Analytics",
      "Applied ML & MLOps",
      "Business Intelligence",
    ],
    progression: [
      { stage: "Entry (0–2 yrs)", roles: "Data Analyst, Junior Data Engineer, BI Developer", horizon: "Insights & ETL" },
      { stage: "Mid (3–6 yrs)", roles: "Senior Data Engineer, Data Scientist, Analytics Lead", horizon: "Architecture & Causal Design" },
      { stage: "Senior (7+ yrs)", roles: "Head of Data, Principal Data Architect", horizon: "Enterprise Data" },
    ],
    aiShiftSummary:
      "Routine chart plotting is automated by AI assistants; building trustworthy pipelines, causal inference frameworks and production ML platforms remains high-growth.",
    matchingFieldSlugs: ["engineering-cs", "data-analytics"],
    matchingKeywords: ["data", "bigquery", "databricks", "spark", "analytics", "deep learning"],
    iconKey: "database",
  },
  {
    id: "marketing",
    name: "Marketing",
    tagline: "Drive customer acquisition, brand trust and revenue strategy.",
    overview:
      "Modern marketing blends qualitative customer psychology, brand storytelling, lifecycle CRM, attribution analytics and product launch execution.",
    requiredSkills: [
      "Market Positioning & Consumer Insights",
      "Performance & Attribution Analytics",
      "Lifecycle Retention & Content Strategy",
      "Experimentation & Funnel Optimization",
      "Go-To-Market Planning",
    ],
    typicalPathways: [
      "BBA / Communications / Economics / MBA in Marketing & Digital Strategy",
    ],
    specialisations: [
      "Product Marketing",
      "Growth & Performance Marketing",
      "Brand & Consumer Strategy",
      "B2B Revenue Marketing",
    ],
    progression: [
      { stage: "Entry (0–2 yrs)", roles: "Growth Associate, Brand Executive, Product Marketing Analyst", horizon: "Campaign Execution" },
      { stage: "Mid (3–6 yrs)", roles: "Growth Marketing Lead, Product Marketing Manager", horizon: "Channel Ownership" },
      { stage: "Senior (7+ yrs)", roles: "Head of Growth, VP Marketing, CMO", horizon: "Market Category" },
    ],
    aiShiftSummary:
      "Basic SEO copy and social captions face steep automation; brand positioning, partnerships and quantitative funnel attribution retain strong human leverage.",
    matchingFieldSlugs: ["management", "social-sciences"],
    matchingKeywords: ["management", "marketing", "mba", "economics", "brand"],
    iconKey: "marketing",
  },
  {
    id: "entrepreneurship",
    name: "Entrepreneurship",
    tagline: "Identify customer problems, launch ventures and manage capital wisely.",
    overview:
      "Entrepreneurship combines domain depth with customer discovery, rapid product iteration, unit economics literacy and team building across tech, D2C, EdTech and B2B services.",
    requiredSkills: [
      "Customer Discovery & Sales",
      "Unit Economics & Runway Planning",
      "Product Prototyping",
      "Hiring & Execution Cadence",
      "Fundraising & Partnerships",
    ],
    typicalPathways: [
      "Interdisciplinary UG (Tech / Design / Commerce) -> Venture / Family Business / Startup Operator -> Founder",
    ],
    specialisations: [
      "Technology Ventures",
      "Small Business & Family Enterprise Growth",
      "Social & Climate Entrepreneurship",
      "Venture Building & Product Studio",
    ],
    progression: [
      { stage: "Stage 1", roles: "Founder's Office, Early Startup Generalist", horizon: "0-to-1 Learning" },
      { stage: "Stage 2", roles: "Co-Founder / Venture Builder / Business Head", horizon: "Product-Market Fit" },
      { stage: "Stage 3", roles: "Scaling CEO / Multi-Product Operator", horizon: "Compounding Scale" },
    ],
    aiShiftSummary:
      "Small lean teams can now ship products rapidly using AI tooling, lowering initial build costs while making distribution, domain insight and customer trust the true moats.",
    matchingFieldSlugs: ["management", "engineering-cs"],
    matchingKeywords: ["mba", "cs50", "management", "aws", "genai"],
    iconKey: "rocket",
  },
];

function getDomainIcon(key: CareerDomainProfile["iconKey"]) {
  switch (key) {
    case "briefcase":
      return Briefcase;
    case "finance":
      return LineChart;
    case "cpu":
      return Cpu;
    case "layers":
      return Layers;
    case "health":
      return HeartPulse;
    case "design":
      return Palette;
    case "law":
      return Scale;
    case "database":
      return Database;
    case "marketing":
      return Megaphone;
    case "rocket":
      return Rocket;
  }
}

export function CareersExplorerClient({
  catalogItems,
  initialDomainId,
}: {
  catalogItems: UnifiedCatalogItem[];
  initialDomainId?: string;
}) {
  const { openEnquiry } = useEnquiry();
  const [selectedId, setSelectedId] = useState<string>(
    CAREER_DOMAINS.find((d) => d.id === initialDomainId)?.id || CAREER_DOMAINS[0].id,
  );

  const activeDomain = useMemo(
    () => CAREER_DOMAINS.find((d) => d.id === selectedId) || CAREER_DOMAINS[0],
    [selectedId],
  );

  const matchingCourses = useMemo(() => {
    const kws = activeDomain.matchingKeywords;
    const fields = activeDomain.matchingFieldSlugs;

    const scored = catalogItems.map((item) => {
      let score = 0;
      if (fields.includes(item.fieldSlug)) score += 2;
      const hay = `${item.title} ${item.category} ${item.specialisations.join(" ")} ${item.careerPaths.join(" ")}`.toLowerCase();
      for (const kw of kws) {
        if (hay.includes(kw)) score += 1;
      }
      return { item, score };
    });

    return scored
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((x) => x.item)
      .slice(0, 4);
  }, [activeDomain, catalogItems]);

  const ActiveIcon = getDomainIcon(activeDomain.iconKey);

  return (
    <div className="t-bg t-text pb-20">
      {/* Banner */}
      <section className="border-b border-[var(--border)] bg-[var(--bg-surface)]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <span className="eyebrow">Career Discovery Hub</span>
              <h1 className="mt-1 text-3xl font-extrabold tracking-tight t-text sm:text-4xl">
                Explore Career Pathways & Skills
              </h1>
              <p className="mt-2 text-sm leading-relaxed t-muted">
                Browse 10 major industry domains to inspect required skills, progression ladders, AI-era
                industry shifts and the relevant courses or degrees that get you there.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/onboard" className="btn-primary text-xs px-4 py-2.5">
                <Compass size={14} />
                Run Career Finder
              </Link>
              <Link href="/job-security" className="btn-secondary text-xs px-4 py-2.5">
                <ShieldCheck size={14} className="text-[var(--green)]" />
                Check AI Resilience Index
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Domain Selector + Active Detail */}
      <section id="domains" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left Domain Rail */}
          <aside className="lg:col-span-4 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider t-faint mb-3 px-1">
              10 Career Domains
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
              {CAREER_DOMAINS.map((dom) => {
                const Icon = getDomainIcon(dom.iconKey);
                const active = dom.id === activeDomain.id;
                return (
                  <button
                    key={dom.id}
                    type="button"
                    onClick={() => setSelectedId(dom.id)}
                    className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-all ${
                      active
                        ? "border-[var(--accent)] bg-[var(--accent-dim)] shadow-sm"
                        : "border-[var(--border)] bg-[var(--bg-elevated)] hover:border-[var(--border-focus)]"
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                        active ? "bg-[var(--accent)] text-white" : "bg-[var(--bg-surface)] t-accent"
                      }`}
                    >
                      <Icon size={17} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className={`text-sm font-bold ${active ? "t-accent" : "t-text"}`}>
                        {dom.name}
                      </p>
                      <p className="mt-0.5 text-[11px] t-muted line-clamp-1">{dom.tagline}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right Career Detail Panel */}
          <div className="lg:col-span-8 space-y-6">
            {/* Overview Header */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent)] text-white">
                    <ActiveIcon size={22} />
                  </span>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider t-accent">
                      Career Pathway Guide
                    </span>
                    <h2 className="text-2xl font-extrabold t-text">{activeDomain.name}</h2>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    openEnquiry({
                      courseName: `${activeDomain.name} Pathway Guidance`,
                      intent: "advisor_callback",
                      source: `career_domain_${activeDomain.id}`,
                    })
                  }
                  className="btn-secondary text-xs px-4 py-2"
                >
                  Talk to Career Advisor
                </button>
              </div>

              <p className="text-sm leading-relaxed t-muted">{activeDomain.overview}</p>
            </div>

            {/* Required Skills & Specialisations */}
            <div id="specialisations" className="grid gap-5 sm:grid-cols-2">
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 space-y-3">
                <h3 className="text-sm font-bold t-text">Core Skills Required</h3>
                <ul className="space-y-2 text-xs">
                  {activeDomain.requiredSkills.map((sk) => (
                    <li key={sk} className="flex items-center gap-2 t-muted">
                      <CheckCircle2 size={14} className="text-[var(--green)] shrink-0" />
                      <span className="t-text font-medium">{sk}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 space-y-3">
                <h3 className="text-sm font-bold t-text">Relevant Specialisations</h3>
                <div className="flex flex-wrap gap-2">
                  {activeDomain.specialisations.map((sp) => (
                    <Link
                      key={sp}
                      href={`/marketplace?search=${encodeURIComponent(sp)}`}
                      className="rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold t-text hover:border-[var(--accent)]"
                    >
                      {sp}
                    </Link>
                  ))}
                </div>
                <div className="pt-2">
                  <Link
                    href="/psychometric"
                    className="text-xs font-semibold t-accent hover:underline inline-flex items-center gap-1"
                  >
                    Take Career Assessment to test fit →
                  </Link>
                </div>
              </div>
            </div>

            {/* Typical Education Pathways */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 space-y-3">
              <h3 className="text-base font-bold t-text flex items-center gap-2">
                <GraduationCap size={17} className="t-accent" />
                Typical Education Pathways
              </h3>
              <ul className="space-y-2.5 text-xs">
                {activeDomain.typicalPathways.map((pw) => (
                  <li
                    key={pw}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 font-medium t-text"
                  >
                    {pw}
                  </li>
                ))}
              </ul>
            </div>

            {/* Career Progression */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold t-text flex items-center gap-2">
                  <TrendingUp size={17} className="t-accent" />
                  Career Progression Ladder
                </h3>
                <Link
                  href="/career-trajectory"
                  className="text-xs font-semibold t-accent hover:underline"
                >
                  Open Multi-Year Trajectory Modeler →
                </Link>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                {activeDomain.progression.map((p) => (
                  <div
                    key={p.stage}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
                  >
                    <span className="text-[10px] font-bold uppercase tracking-wider t-accent">
                      {p.horizon} · {p.stage}
                    </span>
                    <p className="mt-1.5 text-xs font-bold leading-snug t-text">{p.roles}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* AI-Related Industry Shifts */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--green)]">
                  AI-Era Industry Outlook
                </p>
                <p className="text-xs leading-relaxed t-text">{activeDomain.aiShiftSummary}</p>
              </div>
              <Link
                href="/job-security"
                className="btn-secondary text-xs px-4 py-2 shrink-0"
              >
                Inspect AI Safety Data
                <ArrowRight size={13} />
              </Link>
            </div>

            {/* Connected Relevant Courses */}
            <div className="space-y-4 pt-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-xl font-bold t-text">
                    Courses & Programmes for {activeDomain.name}
                  </h3>
                  <p className="text-xs t-muted">
                    Direct listings from our marketplace aligned with skills in this domain.
                  </p>
                </div>
                <Link
                  href={`/marketplace?search=${encodeURIComponent(activeDomain.matchingKeywords[0] || "")}`}
                  className="text-xs font-semibold t-accent hover:underline"
                >
                  See All Matching Courses →
                </Link>
              </div>

              {matchingCourses.length > 0 ? (
                <div className="grid gap-5 sm:grid-cols-2">
                  {matchingCourses.map((course) => (
                    <CourseListingCard
                      key={course.id}
                      item={course}
                      sourceTag={`career_${activeDomain.id}`}
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 text-center text-xs t-muted">
                  Explore our full{" "}
                  <Link href="/marketplace" className="t-accent font-semibold underline">
                    Course Marketplace
                  </Link>{" "}
                  to filter all degrees and certifications.
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
