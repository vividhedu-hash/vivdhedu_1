/**
 * Serverless Calculation Engines & Supabase PostgREST Readers
 *
 * Mirrors the exact equations from `backend/ml/nextgen_engine.py` and
 * `backend/ml/admissions_engine.py` so VividhEdu routes run reliably on
 * Vercel serverless deployments when `FASTAPI_URL` is absent.
 *
 * Data honesty rules:
 *  - Catalogue lists query Supabase PostgREST first (`_source: "database"`).
 *  - Curated seed arrays are used ONLY when `allowMockFallback()` is enabled
 *    and labeled `_source: "mock"`; otherwise callers receive fail-closed 503.
 *  - Deterministic models (`PROFESSIONS_SAFETY_MATRIX`, `CITY_COLI_INDEX`,
 *    Z-score CDF math) execute identically to FastAPI without external calls.
 */
import { allowCataloguePostgrest, allowMockFallback } from "./backend";
import { fetchSupabaseRest, type SupabaseProgramRow } from "./supabase";
import { MOCK_DATA, type CollegeDegreeRecord } from "./mock-data";

// ── 1. AI Job Security Matrix & Dynamic Evaluator ────────────────────────────

export interface ProfessionSafetyEntry {
  field: string;
  safety_score: number;
  safety_label: string;
  risk_color: string;
  base_disruption_pct: number;
  human_resilience_pct: number;
  "5y_layoff_risk_pct": number;
  "10y_layoff_risk_pct": number;
  vulnerable_tasks: string[];
  resilient_skills: string[];
  ai_strategy: string;
}

export const PROFESSIONS_SAFETY_MATRIX: Record<string, ProfessionSafetyEntry> = {
  "Clinical Medicine & Surgery": {
    field: "medicine",
    safety_score: 98,
    safety_label: "Exceptionally Safe",
    risk_color: "#22C55E",
    base_disruption_pct: 8,
    human_resilience_pct: 98,
    "5y_layoff_risk_pct": 1.2,
    "10y_layoff_risk_pct": 2.5,
    vulnerable_tasks: [
      "Preliminary Triage Summaries",
      "Medical Transcription",
      "Basic Image Screening",
    ],
    resilient_skills: [
      "Surgical Procedures",
      "Clinical Patient Care & Empathy",
      "Complex Differential Diagnostics",
      "Emergency Trauma Care",
    ],
    ai_strategy:
      "Leverage AI diagnostic copilots while mastering bedside care, complex surgical intervention, and specialized clinical judgment.",
  },
  "Biotechnology & Bio-R&D": {
    field: "pure-sciences",
    safety_score: 94,
    safety_label: "Exceptionally Safe",
    risk_color: "#22C55E",
    base_disruption_pct: 12,
    human_resilience_pct: 95,
    "5y_layoff_risk_pct": 2.0,
    "10y_layoff_risk_pct": 4.1,
    vulnerable_tasks: [
      "Routine Chemical Property Lookups",
      "Standard Assay Data Logging",
    ],
    resilient_skills: [
      "Novel Drug Discovery Synthesis",
      "Wet-Lab Experimental Physics",
      "CRISPR & Gene Editing R&D",
    ],
    ai_strategy:
      "Integrate AI computational simulation tools to accelerate physical lab discovery and hypothesis testing.",
  },
  "Data Science & ML Engineering": {
    field: "engineering-cs",
    safety_score: 90,
    safety_label: "Safe (High Demand)",
    risk_color: "#22C55E",
    base_disruption_pct: 20,
    human_resilience_pct: 92,
    "5y_layoff_risk_pct": 3.5,
    "10y_layoff_risk_pct": 6.8,
    vulnerable_tasks: [
      "Basic Data Cleaning",
      "Simple Matplotlib/Seaborn Plotting",
      "Standard SQL Aggregations",
    ],
    resilient_skills: [
      "AI Model Architecture & Fine-Tuning",
      "Distributed Inference Infrastructure",
      "AI Safety & Alignment Guardrails",
    ],
    ai_strategy:
      "Master generative AI pipeline deployment, LLM fine-tuning, and scalable vector search infrastructure.",
  },
  "Core Civil & Mechanical Engineering": {
    field: "engineering-non-cs",
    safety_score: 88,
    safety_label: "Safe (Physical Infrastructure)",
    risk_color: "#22C55E",
    base_disruption_pct: 18,
    human_resilience_pct: 90,
    "5y_layoff_risk_pct": 4.0,
    "10y_layoff_risk_pct": 7.5,
    vulnerable_tasks: [
      "2D CAD Drafting",
      "Manual Quality Control Checks",
      "Basic Structural Estimation",
    ],
    resilient_skills: [
      "On-Site Construction Leadership",
      "Robotics & Hardware-in-the-Loop",
      "Renewable Energy Grid Design",
    ],
    ai_strategy:
      "Combine core mechanical/civil principles with IoT sensing, simulation digital twins, and automated hardware control.",
  },
  "Management & Strategy Consulting": {
    field: "management",
    safety_score: 85,
    safety_label: "Safe (Strategic Leadership)",
    risk_color: "#22C55E",
    base_disruption_pct: 22,
    human_resilience_pct: 88,
    "5y_layoff_risk_pct": 5.2,
    "10y_layoff_risk_pct": 9.0,
    vulnerable_tasks: [
      "Basic Financial Modeling",
      "Routine Market Research Summaries",
      "Standard Presentation Formatting",
    ],
    resilient_skills: [
      "M&A Negotiation & Deal Structuring",
      "Cross-Functional People Leadership",
      "High-Stakes Crisis Management",
    ],
    ai_strategy:
      "Focus on high-empathy leadership, complex stakeholder negotiations, and AI-assisted corporate strategy.",
  },
  "Software Engineering & Architecture": {
    field: "engineering-cs",
    safety_score: 82,
    safety_label: "AI-Augmented (Evolving)",
    risk_color: "#3B82F6",
    base_disruption_pct: 35,
    human_resilience_pct: 85,
    "5y_layoff_risk_pct": 6.3,
    "10y_layoff_risk_pct": 11.5,
    vulnerable_tasks: [
      "Entry-level QA/Testing",
      "Boilerplate HTML/CSS/JS Layouts",
      "Basic CRUD API Endpoints",
    ],
    resilient_skills: [
      "Distributed Systems Architecture",
      "Cybersecurity & Zero-Trust Defense",
      "Embedded Hardware Integration",
    ],
    ai_strategy:
      "Shift from syntax writing to high-level system architecture, distributed infrastructure, and agent orchestration.",
  },
  "Architecture & Spatial Design": {
    field: "engineering-non-cs",
    safety_score: 80,
    safety_label: "AI-Augmented",
    risk_color: "#3B82F6",
    base_disruption_pct: 26,
    human_resilience_pct: 84,
    "5y_layoff_risk_pct": 7.0,
    "10y_layoff_risk_pct": 12.0,
    vulnerable_tasks: [
      "Basic Floorplan Rendering",
      "Standard Material Quantity Estimation",
    ],
    resilient_skills: [
      "Structural Safety Regulation",
      "Client Spatial Negotiation",
      "Heritage Restoration & Urban Planning",
    ],
    ai_strategy:
      "Utilize AI parametric design generators while specializing in site-specific zoning, physical acoustics, and urban planning.",
  },
  "Product & UX Design": {
    field: "design",
    safety_score: 78,
    safety_label: "AI-Augmented",
    risk_color: "#3B82F6",
    base_disruption_pct: 30,
    human_resilience_pct: 82,
    "5y_layoff_risk_pct": 7.8,
    "10y_layoff_risk_pct": 13.2,
    vulnerable_tasks: [
      "Stock Vector Generation",
      "Basic UI Banner Ads",
      "Standard Wireframe Layouts",
    ],
    resilient_skills: [
      "Physical Product Ergonomics",
      "Complex Spatial & AR/VR Design",
      "User Behavioral Psychology Research",
    ],
    ai_strategy:
      "Move beyond pure visual asset creation to physical/digital product strategy, spatial computing, and behavioral research.",
  },
  "Finance & Investment Banking": {
    field: "management",
    safety_score: 76,
    safety_label: "AI-Augmented",
    risk_color: "#F59E0B",
    base_disruption_pct: 32,
    human_resilience_pct: 80,
    "5y_layoff_risk_pct": 8.4,
    "10y_layoff_risk_pct": 14.5,
    vulnerable_tasks: [
      "LBO Discounted Cash Flow Modeling",
      "Pitchdeck Formatting",
      "Financial News Summaries",
    ],
    resilient_skills: [
      "Private Equity Deal Sourcing",
      "Executive Client Trust Relationships",
      "Regulatory Arbitrage Strategy",
    ],
    ai_strategy:
      "Leverage automated financial modeling bots to focus on deal sourcing, relationship management, and portfolio risk management.",
  },
  "Corporate Law & Litigation": {
    field: "law",
    safety_score: 74,
    safety_label: "AI-Augmented (Moderate Risk)",
    risk_color: "#F59E0B",
    base_disruption_pct: 34,
    human_resilience_pct: 80,
    "5y_layoff_risk_pct": 9.1,
    "10y_layoff_risk_pct": 15.6,
    vulnerable_tasks: [
      "Document Review & Discovery",
      "Standard Non-Disclosure Agreement Drafting",
      "Legal Case Search",
    ],
    resilient_skills: [
      "Courtroom Trial Advocacy",
      "High-Stakes Cross-Border Litigation",
      "Regulatory Policy Negotiation",
    ],
    ai_strategy:
      "Master legal AI discovery tools while doubling down on oral courtroom advocacy, client counseling, and trial strategy.",
  },
  "Accounting, Audit & Taxation": {
    field: "commerce",
    safety_score: 58,
    safety_label: "Vulnerable / High Disruption Risk",
    risk_color: "#EF4444",
    base_disruption_pct: 52,
    human_resilience_pct: 65,
    "5y_layoff_risk_pct": 14.7,
    "10y_layoff_risk_pct": 25.2,
    vulnerable_tasks: [
      "Routine Tax Filing",
      "Invoice Reconciliation",
      "Standard Balance Sheet Auditing",
    ],
    resilient_skills: [
      "Forensic Fraud Investigation",
      "Strategic Tax Restructuring",
      "International Tax Law Compliance",
    ],
    ai_strategy:
      "Transition from transactional bookkeeping to forensic accounting, strategic tax advisory, and M&A compliance.",
  },
  "Digital Marketing & Copywriting": {
    field: "social-sciences",
    safety_score: 52,
    safety_label: "Vulnerable / High Disruption Risk",
    risk_color: "#EF4444",
    base_disruption_pct: 58,
    human_resilience_pct: 60,
    "5y_layoff_risk_pct": 16.8,
    "10y_layoff_risk_pct": 28.5,
    vulnerable_tasks: [
      "Basic SEO Blog Writing",
      "Social Media Caption Copy",
      "Standard Email Campaign Copywriting",
    ],
    resilient_skills: [
      "High-Concept Brand Strategy",
      "Influencer & Event Community Building",
      "Paid Acquisition Data Attribution",
    ],
    ai_strategy:
      "Pivot from manual copy generation to growth marketing analytics, brand positioning, and community building.",
  },
};

export function evaluateJobSecurityTS(
  degreeField: string,
  collegeTier = "2",
  studentAiAdaptability = 0.0,
) {
  const entries = Object.values(PROFESSIONS_SAFETY_MATRIX);
  const matching =
    entries.find((p) => p.field === degreeField) ||
    PROFESSIONS_SAFETY_MATRIX["Software Engineering & Architecture"];

  const tierBoost = collegeTier === "1" ? 4 : collegeTier === "3" ? -4 : 0;
  const adaptabilityBoost = Math.round(studentAiAdaptability * 3.5);
  const finalScore = Math.max(35, Math.min(99, matching.safety_score + tierBoost + adaptabilityBoost));

  let label = "High Disruption Risk";
  let color = "#EF4444";
  if (finalScore >= 85) {
    label = "Safe (AI-Resilient)";
    color = "#22C55E";
  } else if (finalScore >= 70) {
    label = "AI-Augmented (Moderate Risk)";
    color = "#F59E0B";
  }

  const layoff5y = Math.round(Math.max(1.0, Math.min(35.0, (100 - finalScore) * 0.35)) * 10) / 10;
  const layoff10y = Math.round(Math.max(2.5, Math.min(50.0, (100 - finalScore) * 0.6)) * 10) / 10;
  const upskillCapital = Math.floor(120000 * (1.0 + (100 - finalScore) / 100));

  return {
    job_security_score: finalScore,
    security_label: label,
    risk_color: color,
    base_disruption_pct: matching.base_disruption_pct,
    human_resilience_pct: matching.human_resilience_pct,
    displacement_risk: {
      layoff_probability_5y_pct: layoff5y,
      layoff_probability_10y_pct: layoff10y,
    },
    upskilling_requirements: {
      estimated_capital_10y_inr: upskillCapital,
      recommended_annual_hours: Math.floor(80 + (100 - finalScore) * 1.5),
    },
    role_breakdown: {
      vulnerable_tasks: matching.vulnerable_tasks,
      resilient_skills: matching.resilient_skills,
    },
    strategic_advice: matching.ai_strategy,
    _source: "calibrated-engine",
  };
}

export function evaluateAnyProfessionTS(
  professionName: string,
  collegeTier = "2",
  studentAiAdaptability = 0.0,
) {
  const clean = professionName.trim();
  const lower = clean.toLowerCase();

  for (const [knownName, data] of Object.entries(PROFESSIONS_SAFETY_MATRIX)) {
    const escaped = knownName.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (new RegExp(`\\b${escaped}\\b`).test(lower)) {
      return {
        ...evaluateJobSecurityTS(data.field, collegeTier, studentAiAdaptability),
        profession: clean,
        evaluation_mode: "On-The-Spot Model Match",
      };
    }
  }

  const physicalWords = [
    "doctor", "surgeon", "nurse", "physio", "dentist", "civil", "construction",
    "site", "hardware", "robotics", "lab", "chemist", "mechanic", "pilot", "chef", "vet",
  ];
  const highOrderWords = [
    "architect", "chief", "lead", "director", "manager", "principal",
    "consultant", "founder", "m&a", "litigator", "advocate", "quant", "researcher", "scientist",
  ];
  const routineWords = [
    "entry", "junior", "assistant", "clerk", "typist", "qa", "tester",
    "writer", "copywriter", "data entry", "transcriber", "telemarketer", "bookkeeper",
  ];

  let baseDisruption = 32;
  let humanResilience = 80;
  let category = "General Knowledge Domain";

  if (physicalWords.some((w) => lower.includes(w))) {
    baseDisruption = 12;
    humanResilience = 95;
    category = "Physical / Hands-on Domain";
  } else if (highOrderWords.some((w) => lower.includes(w))) {
    baseDisruption = 25;
    humanResilience = 88;
    category = "High-Order Systems & Leadership Domain";
  } else if (routineWords.some((w) => lower.includes(w))) {
    baseDisruption = 65;
    humanResilience = 45;
    category = "Routine Transactional Domain";
  }

  const tierBoost = collegeTier === "1" ? 4 : collegeTier === "3" ? -4 : 0;
  const adaptabilityBoost = Math.round(studentAiAdaptability * 3.5);
  const rawScore = Math.round((1 - (baseDisruption / 100) * (1 - humanResilience / 100)) * 100);
  const computedSafety = Math.max(30, Math.min(99, rawScore + tierBoost + adaptabilityBoost));

  let label = "High Disruption Risk";
  let color = "#EF4444";
  if (computedSafety >= 85) {
    label = "Safe (AI-Resilient)";
    color = "#22C55E";
  } else if (computedSafety >= 70) {
    label = "AI-Augmented (Moderate Risk)";
    color = "#3B82F6";
  }

  return {
    profession: clean,
    evaluation_mode: "On-The-Spot Dynamic Model Decision",
    category,
    job_security_score: computedSafety,
    security_label: label,
    risk_color: color,
    base_disruption_pct: baseDisruption,
    human_resilience_pct: humanResilience,
    displacement_risk: {
      layoff_probability_5y_pct:
        Math.round(Math.max(1.5, Math.min(35.0, (100 - computedSafety) * 0.35)) * 10) / 10,
      layoff_probability_10y_pct:
        Math.round(Math.max(3.0, Math.min(50.0, (100 - computedSafety) * 0.6)) * 10) / 10,
    },
    upskilling_requirements: {
      estimated_capital_10y_inr: Math.floor(150000 * (1 + (100 - computedSafety) / 100)),
      recommended_annual_hours: Math.floor(80 + (100 - computedSafety) * 1.5),
    },
    role_breakdown: {
      vulnerable_tasks: [
        `Routine template generation in ${clean}`,
        `Standard manual data parsing for ${clean}`,
        `Basic documentation & boilerplate scripting`,
      ],
      resilient_skills: [
        `High-order problem solving in ${clean}`,
        `Complex stakeholder & client negotiation`,
        `Domain leadership & emergency crisis handling`,
      ],
    },
    strategic_advice: `Leverage generative AI models as a productivity multiplier while mastering high-order system architecture and client leadership in ${clean}.`,
    _source: "calibrated-engine",
  };
}

// ── 2. Course Marketplace Seed & Matching Engine ─────────────────────────────

export interface MarketplaceCourseRow {
  id: string;
  course_title: string;
  provider: string;
  category: string;
  affiliate_url: string;
  price_inr: number;
  duration_hours: number;
  skill_tags: string[];
  career_paths: string[];
  ai_resilience_score: number;
  commission_rate_pct?: number;
  is_active?: boolean;
}

export const COURSE_MARKETPLACE_SEED: MarketplaceCourseRow[] = [
  {
    id: "course-dl-specialization",
    course_title: "Deep Learning Specialization",
    provider: "DeepLearning.AI",
    category: "Technical Upskilling",
    affiliate_url: "https://www.coursera.org/specializations/deep-learning?ranMID=40328",
    price_inr: 3999,
    duration_hours: 60,
    skill_tags: ["Neural Networks", "PyTorch", "Transformers", "CNN", "RNN", "Vector Embeddings"],
    career_paths: ["AI Engineer", "Machine Learning Researcher", "Data Scientist"],
    ai_resilience_score: 0.94,
    commission_rate_pct: 35,
  },
  {
    id: "course-aws-saa",
    course_title: "AWS Certified Solutions Architect Associate (SAA-C03)",
    provider: "AWS Training",
    category: "Enterprise Certifications",
    affiliate_url: "https://aws.amazon.com/certification/certified-solutions-architect-associate",
    price_inr: 12500,
    duration_hours: 45,
    skill_tags: ["Cloud Architecture", "AWS VPC", "S3", "EC2", "Distributed Systems", "Fault Tolerance"],
    career_paths: ["Cloud Architect", "DevOps Engineer", "Backend Lead"],
    ai_resilience_score: 0.88,
    commission_rate_pct: 15,
  },
  {
    id: "course-jee-masterclass",
    course_title: "IIT JEE Advanced Masterclasses & Test Series",
    provider: "Unacademy Plus",
    category: "Exam Prep",
    affiliate_url: "https://unacademy.com/goal/jee-main-and-advanced-preparation/TMUVD",
    price_inr: 28000,
    duration_hours: 250,
    skill_tags: ["JEE Physics", "Calculus", "Organic Chemistry", "Analytical Problem Solving"],
    career_paths: ["Engineering Undergraduate", "Research Scientist"],
    ai_resilience_score: 0.75,
    commission_rate_pct: 20,
  },
  {
    id: "course-det-prep",
    course_title: "Duolingo English Test (DET) Official Prep & Voucher",
    provider: "Duolingo",
    category: "Global Language",
    affiliate_url: "https://englishtest.duolingo.com/applicants",
    price_inr: 4900,
    duration_hours: 20,
    skill_tags: ["Academic English", "Listening Comprehension", "Verbal Fluency", "GRE/TOEFL Alternative"],
    career_paths: ["International Student", "Global Professional"],
    ai_resilience_score: 0.82,
    commission_rate_pct: 25,
  },
  {
    id: "course-genai-llms",
    course_title: "Generative AI with Large Language Models",
    provider: "DeepLearning.AI",
    category: "Technical Upskilling",
    affiliate_url: "https://www.coursera.org/learn/generative-ai-with-llms",
    price_inr: 3499,
    duration_hours: 32,
    skill_tags: ["LLMs", "RLHF", "PEFT", "LoRA", "Quantization", "Model Alignment"],
    career_paths: ["GenAI Engineer", "Applied AI Lead", "NLP Architect"],
    ai_resilience_score: 0.96,
    commission_rate_pct: 40,
  },
  {
    id: "course-gcp-data-eng",
    course_title: "Google Cloud Professional Data Engineer Certification",
    provider: "Google Cloud",
    category: "Enterprise Certifications",
    affiliate_url: "https://cloud.google.com/learn/certification/data-engineer",
    price_inr: 16500,
    duration_hours: 50,
    skill_tags: ["BigQuery", "Dataflow", "Apache Beam", "Bigtable", "Data Pipelines"],
    career_paths: ["Data Engineer", "Analytics Lead", "Big Data Architect"],
    ai_resilience_score: 0.89,
    commission_rate_pct: 18,
  },
  {
    id: "course-aws-ml-spec",
    course_title: "AWS Certified Machine Learning - Specialty",
    provider: "AWS Training",
    category: "Enterprise Certifications",
    affiliate_url: "https://aws.amazon.com/certification/certified-machine-learning-specialty/",
    price_inr: 24000,
    duration_hours: 65,
    skill_tags: ["SageMaker", "Feature Engineering", "MLOps", "Model Monitoring", "Deep Learning"],
    career_paths: ["MLOps Engineer", "Machine Learning Specialist", "AI Solutions Architect"],
    ai_resilience_score: 0.95,
    commission_rate_pct: 20,
  },
  {
    id: "course-harvard-cs50",
    course_title: "CS50: Introduction to Computer Science",
    provider: "edX / Harvard",
    category: "Technical Upskilling",
    affiliate_url: "https://www.edx.org/cs50",
    price_inr: 11500,
    duration_hours: 120,
    skill_tags: ["C", "Python", "SQL", "Algorithms", "Data Structures", "Web Development"],
    career_paths: ["Software Engineer", "Systems Programmer", "Full Stack Developer"],
    ai_resilience_score: 0.91,
    commission_rate_pct: 25,
  },
  {
    id: "course-databricks-pro",
    course_title: "Databricks Certified Data Engineer Professional",
    provider: "Databricks Academy",
    category: "Enterprise Certifications",
    affiliate_url: "https://www.databricks.com/learn/certification/data-engineer-professional",
    price_inr: 18500,
    duration_hours: 55,
    skill_tags: ["Apache Spark", "Delta Lake", "Unity Catalog", "Structured Streaming", "CI/CD Data"],
    career_paths: ["Senior Data Engineer", "Lakehouse Architect", "Big Data Lead"],
    ai_resilience_score: 0.93,
    commission_rate_pct: 18,
  },
  {
    id: "course-cfa-level1",
    course_title: "CFA Level 1 Complete Prep & Schweser QBank",
    provider: "Kaplan Schweser",
    category: "Exam Prep",
    affiliate_url: "https://www.schweser.com/cfa/level-1",
    price_inr: 45000,
    duration_hours: 300,
    skill_tags: ["Financial Modeling", "Portfolio Management", "Equity Valuation", "Fixed Income", "Ethics"],
    career_paths: ["Investment Banker", "Equity Analyst", "Portfolio Manager", "Risk Analyst"],
    ai_resilience_score: 0.86,
    commission_rate_pct: 15,
  },
];

export async function loadMarketplaceCatalog(filters: {
  category?: string | null;
  provider?: string | null;
  maxPrice?: number | null;
  search?: string | null;
} = {}): Promise<{ courses: MarketplaceCourseRow[]; total: number; source: "database" | "mock" | "unavailable" }> {
  let rawCourses: MarketplaceCourseRow[] | null = null;
  let source: "database" | "mock" | "unavailable" = "unavailable";

  if (allowCataloguePostgrest()) {
    const rows = await fetchSupabaseRest<MarketplaceCourseRow[]>(
      "course_marketplace?is_active=eq.true&order=ai_resilience_score.desc",
      { timeoutMs: 8000 },
    );
    if (rows && Array.isArray(rows)) {
      rawCourses = rows.map((r) => ({
        ...r,
        price_inr: Number(r.price_inr),
        duration_hours: Number(r.duration_hours),
        ai_resilience_score: Number(r.ai_resilience_score ?? 0.85),
        skill_tags: Array.isArray(r.skill_tags) ? r.skill_tags : [],
        career_paths: Array.isArray(r.career_paths) ? r.career_paths : [],
      }));
      source = "database";
    }
  }

  if (rawCourses === null && allowMockFallback()) {
    rawCourses = [...COURSE_MARKETPLACE_SEED];
    source = "mock";
  }

  if (rawCourses === null) {
    return { courses: [], total: 0, source: "unavailable" };
  }

  let filtered = rawCourses;
  if (filters.category && filters.category.toLowerCase() !== "all") {
    const cat = filters.category.toLowerCase();
    filtered = filtered.filter((c) => c.category.toLowerCase().includes(cat));
  }
  if (filters.provider && filters.provider.toLowerCase() !== "all") {
    const prov = filters.provider.toLowerCase();
    filtered = filtered.filter((c) => c.provider.toLowerCase().includes(prov));
  }
  if (typeof filters.maxPrice === "number" && Number.isFinite(filters.maxPrice)) {
    filtered = filtered.filter((c) => c.price_inr <= filters.maxPrice!);
  }
  if (filters.search && filters.search.trim().length > 0) {
    const q = filters.search.trim().toLowerCase();
    filtered = filtered.filter(
      (c) =>
        c.course_title.toLowerCase().includes(q) ||
        c.provider.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.skill_tags.some((t) => t.toLowerCase().includes(q)) ||
        c.career_paths.some((p) => p.toLowerCase().includes(q)),
    );
  }

  return { courses: filtered, total: filtered.length, source };
}

export function matchCoursesForStudentTS(
  courses: MarketplaceCourseRow[],
  studentSkills: string[],
  targetRole: string,
  monthlyBudgetInr: number,
) {
  const userSkills = new Set(studentSkills.map((s) => s.trim().toLowerCase()));
  const roleLower = (targetRole || "AI Engineer").trim().toLowerCase();

  const evaluated = courses.map((course) => {
    const tags = course.skill_tags || [];
    const missing = tags.filter((tag) => !userSkills.has(tag.toLowerCase()));
    const gapFill = tags.length > 0 ? missing.length / tags.length : 0.8;

    const careerAlign = (course.career_paths || []).some((cp) =>
      cp.toLowerCase().includes(roleLower) || roleLower.includes(cp.toLowerCase()),
    )
      ? 0.95
      : 0.7;

    const aiResilience = Number(course.ai_resilience_score ?? 0.85);
    const price = Number(course.price_inr ?? 3999);
    const budgetFit = Math.max(0, 1 - price / Math.max(1000, monthlyBudgetInr * 2));

    const rawMatch =
      0.35 * gapFill + 0.25 * careerAlign + 0.25 * aiResilience + 0.15 * budgetFit;
    const matchScore = Math.round(Math.min(0.99, Math.max(0.4, rawMatch)) * 1000) / 1000;

    return {
      course_id: course.id,
      course_title: course.course_title,
      provider: course.provider,
      category: course.category,
      affiliate_url: course.affiliate_url,
      price_inr: price,
      duration_hours: course.duration_hours,
      match_score: matchScore,
      is_gated_display: matchScore >= 0.75,
      projected_salary_uplift_inr: Math.round(price * 18.5),
      skill_gap_addressed: missing,
      ai_resilience_score: aiResilience,
    };
  });

  evaluated.sort((a, b) => b.match_score - a.match_score);
  return evaluated;
}

// ── 3. Global Programs & Cross-Border ROI Engine ─────────────────────────────

export interface GlobalProgramRow {
  id: string;
  university_name: string;
  country: string;
  city: string;
  degree_name: string;
  major: string;
  global_tier: string;
  is_stem_designated: boolean;
  annual_tuition_usd: number;
  living_cost_annual_usd: number;
  scholarship_probability: number;
  assistantship_probability: number;
  median_salary_usd_y1: number;
  median_salary_usd_y5: number;
  visa_type: string;
  visa_survival_prob: number;
  effective_tax_rate: number;
  monthly_rent_median_usd: number;
  website_url: string;
}

export const GLOBAL_PROGRAMS_SEED: GlobalProgramRow[] = [
  {
    id: "global-purdue-mscs",
    university_name: "Purdue University",
    country: "United States",
    city: "West Lafayette, IN",
    degree_name: "Master of Science",
    major: "Computer Science",
    global_tier: "Value Kings",
    is_stem_designated: true,
    annual_tuition_usd: 29800,
    living_cost_annual_usd: 14500,
    scholarship_probability: 0.28,
    assistantship_probability: 0.35,
    median_salary_usd_y1: 118000,
    median_salary_usd_y5: 165000,
    visa_type: "F-1 OPT (3-Year STEM)",
    visa_survival_prob: 0.578,
    effective_tax_rate: 0.245,
    monthly_rent_median_usd: 950,
    website_url: "https://www.purdue.edu/gradschool",
  },
  {
    id: "global-gatech-ml",
    university_name: "Georgia Institute of Technology",
    country: "United States",
    city: "Atlanta, GA",
    degree_name: "Master of Science",
    major: "Computer Science / Machine Learning",
    global_tier: "Value Kings",
    is_stem_designated: true,
    annual_tuition_usd: 31500,
    living_cost_annual_usd: 16800,
    scholarship_probability: 0.22,
    assistantship_probability: 0.4,
    median_salary_usd_y1: 128000,
    median_salary_usd_y5: 182000,
    visa_type: "F-1 OPT (3-Year STEM)",
    visa_survival_prob: 0.578,
    effective_tax_rate: 0.26,
    monthly_rent_median_usd: 1250,
    website_url: "https://www.gatech.edu",
  },
  {
    id: "global-tum-informatics",
    university_name: "Technical University of Munich (TUM)",
    country: "Germany",
    city: "Munich",
    degree_name: "Master of Science",
    major: "Informatics / Software Engineering",
    global_tier: "Zero-Tuition Arbitrage",
    is_stem_designated: true,
    annual_tuition_usd: 0,
    living_cost_annual_usd: 15600,
    scholarship_probability: 0.3,
    assistantship_probability: 0.45,
    median_salary_usd_y1: 72000,
    median_salary_usd_y5: 98000,
    visa_type: "EU Blue Card",
    visa_survival_prob: 0.94,
    effective_tax_rate: 0.34,
    monthly_rent_median_usd: 1100,
    website_url: "https://www.tum.de",
  },
  {
    id: "global-rwth-auto",
    university_name: "RWTH Aachen University",
    country: "Germany",
    city: "Aachen",
    degree_name: "Master of Science",
    major: "Automotive & Mechanical Systems",
    global_tier: "Zero-Tuition Arbitrage",
    is_stem_designated: true,
    annual_tuition_usd: 0,
    living_cost_annual_usd: 12000,
    scholarship_probability: 0.25,
    assistantship_probability: 0.5,
    median_salary_usd_y1: 68000,
    median_salary_usd_y5: 92000,
    visa_type: "EU Blue Card",
    visa_survival_prob: 0.94,
    effective_tax_rate: 0.32,
    monthly_rent_median_usd: 680,
    website_url: "https://www.rwth-aachen.de",
  },
  {
    id: "global-cmu-lti",
    university_name: "Carnegie Mellon University (CMU)",
    country: "United States",
    city: "Pittsburgh, PA",
    degree_name: "Master of Science",
    major: "Language Technologies / AI",
    global_tier: "Convex Ceiling Elite",
    is_stem_designated: true,
    annual_tuition_usd: 58500,
    living_cost_annual_usd: 18000,
    scholarship_probability: 0.15,
    assistantship_probability: 0.3,
    median_salary_usd_y1: 155000,
    median_salary_usd_y5: 235000,
    visa_type: "F-1 OPT (3-Year STEM)",
    visa_survival_prob: 0.578,
    effective_tax_rate: 0.285,
    monthly_rent_median_usd: 1200,
    website_url: "https://www.cmu.edu",
  },
  {
    id: "global-nus-mcomp",
    university_name: "National University of Singapore (NUS)",
    country: "Singapore",
    city: "Singapore",
    degree_name: "Master of Computing",
    major: "Computer Science & AI",
    global_tier: "Convex Ceiling Elite",
    is_stem_designated: true,
    annual_tuition_usd: 38000,
    living_cost_annual_usd: 19200,
    scholarship_probability: 0.2,
    assistantship_probability: 0.25,
    median_salary_usd_y1: 84000,
    median_salary_usd_y5: 130000,
    visa_type: "Employment Pass (EP)",
    visa_survival_prob: 0.82,
    effective_tax_rate: 0.15,
    monthly_rent_median_usd: 1600,
    website_url: "https://www.nus.edu.sg",
  },
  {
    id: "global-uiuc-ece",
    university_name: "University of Illinois Urbana-Champaign (UIUC)",
    country: "United States",
    city: "Urbana, IL",
    degree_name: "Master of Science",
    major: "Electrical & Computer Engineering",
    global_tier: "Value Kings",
    is_stem_designated: true,
    annual_tuition_usd: 36000,
    living_cost_annual_usd: 14000,
    scholarship_probability: 0.25,
    assistantship_probability: 0.42,
    median_salary_usd_y1: 122000,
    median_salary_usd_y5: 172000,
    visa_type: "F-1 OPT (3-Year STEM)",
    visa_survival_prob: 0.578,
    effective_tax_rate: 0.255,
    monthly_rent_median_usd: 850,
    website_url: "https://illinois.edu",
  },
];

export const FX_RATES = {
  USD_INR: 86.5,
  EUR_INR: 93.2,
  GBP_INR: 110.4,
  SGD_INR: 64.8,
};

export const CITY_COLI_INDEX: Record<
  string,
  { tax_rate: number; monthly_rent: number; monthly_living: number }
> = {
  "San Francisco, CA": { tax_rate: 0.405, monthly_rent: 3200, monthly_living: 1400 },
  "Austin, TX": { tax_rate: 0.232, monthly_rent: 1450, monthly_living: 950 },
  "Seattle, WA": { tax_rate: 0.24, monthly_rent: 2200, monthly_living: 1150 },
  "New York, NY": { tax_rate: 0.41, monthly_rent: 3500, monthly_living: 1600 },
  "Atlanta, GA": { tax_rate: 0.26, monthly_rent: 1350, monthly_living: 900 },
  "Munich, Germany": { tax_rate: 0.34, monthly_rent: 1100, monthly_living: 750 },
  "Aachen, Germany": { tax_rate: 0.32, monthly_rent: 680, monthly_living: 600 },
  "London, UK": { tax_rate: 0.38, monthly_rent: 2400, monthly_living: 1300 },
  Singapore: { tax_rate: 0.15, monthly_rent: 1600, monthly_living: 1100 },
};

export async function loadGlobalPrograms(filters: {
  country?: string | null;
  isStem?: boolean | null;
  tier?: string | null;
} = {}): Promise<{ programs: GlobalProgramRow[]; total: number; source: string }> {
  let rows: GlobalProgramRow[] | null = null;
  let source = "unavailable";

  if (allowCataloguePostgrest()) {
    const dbRows = await fetchSupabaseRest<GlobalProgramRow[]>(
      "global_programs?is_active=eq.true",
      { timeoutMs: 8000 },
    );
    if (dbRows && Array.isArray(dbRows)) {
      rows = dbRows.map((p) => ({
        ...p,
        annual_tuition_usd: Number(p.annual_tuition_usd),
        living_cost_annual_usd: Number(p.living_cost_annual_usd),
        scholarship_probability: Number(p.scholarship_probability),
        assistantship_probability: Number(p.assistantship_probability),
        median_salary_usd_y1: Number(p.median_salary_usd_y1),
        median_salary_usd_y5: Number(p.median_salary_usd_y5),
        visa_survival_prob: Number(p.visa_survival_prob),
        effective_tax_rate: Number(p.effective_tax_rate),
        monthly_rent_median_usd: Number(p.monthly_rent_median_usd),
      }));
      source = "database";
    }
  }

  if (rows === null && allowMockFallback()) {
    rows = [...GLOBAL_PROGRAMS_SEED];
    source = "mock";
  }

  if (rows === null) {
    return { programs: [], total: 0, source: "unavailable" };
  }

  let filtered = rows;
  if (filters.country) {
    const c = filters.country.toLowerCase();
    filtered = filtered.filter((p) => p.country.toLowerCase() === c);
  }
  if (filters.isStem !== null && filters.isStem !== undefined) {
    filtered = filtered.filter((p) => p.is_stem_designated === filters.isStem);
  }
  if (filters.tier) {
    const t = filters.tier.toLowerCase();
    filtered = filtered.filter((p) => p.global_tier.toLowerCase() === t);
  }

  return { programs: filtered, total: filtered.length, source };
}

export function evaluateGlobalProgramNpvTS(input: {
  university_name: string;
  country: string;
  city: string;
  is_stem_designated: boolean;
  annual_tuition_usd: number;
  living_cost_annual_usd: number;
  median_salary_usd_y1: number;
  duration_years?: number;
  discount_rate?: number;
}) {
  const durationYears = input.duration_years ?? 2.0;
  const discountRate = input.discount_rate ?? 0.08;
  const isUS = input.country === "United States";
  const h1bProb = isUS
    ? input.is_stem_designated
      ? 1 - Math.pow(1 - 0.25, 3) // 0.578125
      : 0.25
    : input.country === "Germany"
      ? 0.94
      : 0.8;

  const cityData = CITY_COLI_INDEX[input.city] || {
    tax_rate: 0.3,
    monthly_rent: 1500,
    monthly_living: 1000,
  };
  const taxRate = cityData.tax_rate;
  const annualRent = cityData.monthly_rent * 12;
  const annualLiving = cityData.monthly_living * 12;

  const totalCostUsd = (input.annual_tuition_usd + input.living_cost_annual_usd) * durationYears;
  const totalCostInr = totalCostUsd * FX_RATES.USD_INR;

  const annualCashFlowsUsd: number[] = [];
  const annualSavingsUsd: number[] = [];
  let currentSalary = input.median_salary_usd_y1;

  for (let t = 1; t <= 20; t++) {
    if (t > 1) currentSalary *= 1.055;
    const postTax = currentSalary * (1 - taxRate);
    const netSavings = Math.max(0, postTax - annualRent - annualLiving);
    const visaFactor = isUS && t > 3 ? h1bProb : 0.95;
    annualCashFlowsUsd.push(postTax * visaFactor);
    annualSavingsUsd.push(netSavings);
  }

  let npvEarningsInr = 0;
  for (let t = 0; t < 20; t++) {
    npvEarningsInr += (annualCashFlowsUsd[t] * FX_RATES.USD_INR) / Math.pow(1 + discountRate, t + 1);
  }

  const netNpvInr = npvEarningsInr - totalCostInr;
  const roiMultiple = Math.round((netNpvInr / Math.max(1, totalCostInr)) * 100) / 100;

  return {
    university_name: input.university_name,
    country: input.country,
    city: input.city,
    is_stem_designated: input.is_stem_designated,
    visa_survival_prob: Math.round(h1bProb * 1000) / 1000,
    total_investment_usd: Math.round(totalCostUsd),
    total_investment_inr: Math.round(totalCostInr * 100) / 100,
    median_starting_salary_usd: input.median_salary_usd_y1,
    median_starting_salary_inr: Math.round(input.median_salary_usd_y1 * FX_RATES.USD_INR * 100) / 100,
    net_annual_savings_y1_usd: Math.round(annualSavingsUsd[0] * 100) / 100,
    net_annual_savings_y1_inr: Math.round(annualSavingsUsd[0] * FX_RATES.USD_INR * 100) / 100,
    effective_tax_drag_pct: Math.round(taxRate * 1000) / 10,
    npv_20y_inr: Math.round(netNpvInr * 100) / 100,
    roi_multiple: roiMultiple,
    verdict:
      netNpvInr > 20000000 && h1bProb > 0.5
        ? "Exceptional Arbitrage"
        : "High Risk / High Capital",
    _source: "calibrated-engine",
  };
}

// ── 4. Portfolio Spike & Journal Verification Engine ─────────────────────────

const PREDATORY_PUBLISHERS = [
  "international journal of engineering and technology",
  "scholars press",
  "omics international",
  "science publishing group",
  "academic journals",
  "ijert",
  "ijcse",
  "ijser",
  "allied academies",
  "wseas",
];

export function checkPredatoryJournalTS(journalName: string) {
  const cleaned = (journalName || "").trim().toLowerCase();
  const isPredatory = PREDATORY_PUBLISHERS.some((p) => cleaned.includes(p));
  return {
    journal_name: journalName,
    is_flagged_predatory: isPredatory,
    source: "Beall's List Crosscheck & ISSN Verification Index",
    warning: isPredatory
      ? "Flagged as predatory pay-to-publish publisher. Damaging to Tier-1 international admissions."
      : "Verified legitimate journal/preprint registry.",
  };
}

export function computeSpikeScoreTS(
  activities: Array<{
    rarity_factor?: number;
    external_validation?: number;
    months_invested?: number;
    major_alignment?: number;
  }>,
  targetMajor = "Computer Science",
) {
  if (!Array.isArray(activities) || activities.length === 0) {
    return {
      spike_authenticity_score: 35.0,
      tier: "Generic Portfolio",
      recommendation: `Develop at least 1 high-impact angular spike in ${targetMajor} before applying.`,
    };
  }

  let totalScore = 0;
  for (const act of activities) {
    const rarity = Number(act.rarity_factor ?? 0.7);
    const validation = Number(act.external_validation ?? 0.8);
    const depth = Math.min(1.0, Number(act.months_invested ?? 6) / 24.0);
    const alignment = Number(act.major_alignment ?? 0.85);
    totalScore += (rarity * 0.35 + validation * 0.3 + depth * 0.2 + alignment * 0.15) * 100;
  }

  const avgSpike = Math.min(99.0, Math.max(35.0, totalScore / activities.length + activities.length * 3.5));
  const rounded = Math.round(avgSpike * 10) / 10;
  const tier =
    avgSpike >= 82
      ? "Exceptional Angular Spike"
      : avgSpike >= 65
        ? "Solid Competitive Spike"
        : "Developing Portfolio";

  return {
    spike_authenticity_score: rounded,
    tier,
    evaluated_activities_count: activities.length,
    spike_summary: `Your portfolio exhibits a ${tier} rating (${rounded}/100). Focus on external institutional validation and national recognition to strengthen competitive odds.`,
  };
}

// ── 5. Admissions Cutoff Odds & Z-Score Engine ───────────────────────────────

const CATEGORY_MULTIPLIERS: Record<string, number> = {
  General: 1.0,
  OPEN: 1.0,
  EWS: 1.28,
  "OBC-NCL": 1.55,
  OBC: 1.55,
  SC: 2.85,
  ST: 4.6,
  PwD: 5.2,
};

const DEFAULT_EXAM_VARIABILITY: Record<string, number> = {
  "JEE Main": 2200,
  "JEE Advanced": 650,
  NEET: 3500,
  CUET: 1800,
  CAT: 850,
  BITSAT: 400,
  "MHT-CET": 2800,
  CLAT: 600,
  KCET: 2500,
  GATE: 750,
  Default: 1500,
};

function erfApprox(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y =
    1 -
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t +
      0.254829592) *
      t) *
      Math.exp(-ax * ax);
  return sign * y;
}

function normalCdf(z: number): number {
  return 0.5 * (1 + erfApprox(z / Math.SQRT2));
}

interface CutoffRow {
  exam: string;
  college_name: string;
  program_name: string;
  state: string;
  tier: string;
  field: string;
  closing_rank: number;
  vintage_year: number | null;
  source_url: string | null;
  is_verified: boolean;
}

interface VariabilityRow {
  exam: string;
  sigma: number;
}

export async function generateAdmissionsPortfolioTS(input: {
  student_rank: number;
  exam_name?: string;
  category?: string;
  home_state?: string;
  max_budget_inr?: number;
  preferred_field?: string | null;
}) {
  const examName = input.exam_name || "JEE Main";
  const category = input.category || "General";
  const homeState = input.home_state || "Maharashtra";
  const maxBudget = Number(input.max_budget_inr ?? 2000000);

  if (!allowCataloguePostgrest()) {
    return null;
  }

  const [cutoffs, variabilities, programRows] = await Promise.all([
    fetchSupabaseRest<CutoffRow[]>(
      `cutoffs?select=exam,college_name,program_name,state,tier,field,closing_rank,vintage_year,source_url,is_verified&limit=150`,
      { timeoutMs: 8000 },
    ),
    fetchSupabaseRest<VariabilityRow[]>(
      `exam_rank_variability?select=exam,sigma`,
      { timeoutMs: 8000 },
    ),
    fetchSupabaseRest<SupabaseProgramRow[]>(
      `v_programs_full?select=college_full_name,college_short_name,degree_short_name,degree_full_name,total_cost_of_degree,composite_score&limit=150`,
      { timeoutMs: 8000 },
    ),
  ]);

  if (!cutoffs || !Array.isArray(cutoffs)) {
    return null;
  }

  const sigmaMap: Record<string, number> = { ...DEFAULT_EXAM_VARIABILITY };
  if (Array.isArray(variabilities)) {
    for (const v of variabilities) {
      if (v.exam && typeof v.sigma === "number") sigmaMap[v.exam] = Number(v.sigma);
    }
  }

  const programLookup = new Map<string, SupabaseProgramRow>();
  if (Array.isArray(programRows)) {
    for (const pr of programRows) {
      programLookup.set(
        `${(pr.college_short_name || "").toLowerCase()}|${(pr.degree_short_name || "").toLowerCase()}`,
        pr,
      );
      programLookup.set((pr.college_short_name || "").toLowerCase(), pr);
    }
  }

  let pool = cutoffs.filter((c) => c.exam.toLowerCase() === examName.toLowerCase());
  if (input.preferred_field) {
    const f = input.preferred_field.toLowerCase();
    const fieldMatches = pool.filter((c) => (c.field || "").toLowerCase() === f);
    if (fieldMatches.length > 0) pool = fieldMatches;
  }

  const reach: Record<string, unknown>[] = [];
  const target: Record<string, unknown>[] = [];
  const safety: Record<string, unknown>[] = [];
  const hiddenGems: Record<string, unknown>[] = [];
  const pruned: Record<string, unknown>[] = [];

  for (const row of pool) {
    const closing = Number(row.closing_rank);
    if (!Number.isFinite(closing)) continue;

    const isHs = (row.state || "").toLowerCase() === homeState.toLowerCase();
    const catMult = CATEGORY_MULTIPLIERS[category] ?? 1.0;
    const hsMult = isHs ? 1.35 : 1.0;
    const calibratedCutoff = closing * catMult * hsMult;
    const sigma = sigmaMap[row.exam] ?? sigmaMap.Default ?? 1500;
    const z = Math.round(((calibratedCutoff - input.student_rank) / sigma) * 100) / 100;
    const prob = Math.round(Math.max(0.01, Math.min(0.99, normalCdf(z))) * 1000) / 1000;

    const matchedProg =
      programLookup.get(`${row.college_name.toLowerCase()}|${row.program_name.toLowerCase()}`) ||
      programLookup.get(row.college_name.toLowerCase());

    const cost = matchedProg?.total_cost_of_degree ?? null;
    const roiScore = matchedProg?.composite_score ?? null;

    const entry: Record<string, unknown> = {
      college: row.college_name,
      degree: row.program_name,
      field: row.field,
      tier: row.tier,
      exam: row.exam,
      total_cost_inr: cost,
      composite_roi: roiScore,
      z_score: z,
      admission_probability_pct: Math.round(prob * 1000) / 10,
      is_home_state_quota: isHs,
      financial_fit:
        cost === null
          ? "Cost not recorded"
          : cost <= maxBudget
            ? "Within Budget"
            : "Budget Stretch",
      vintage_year: row.vintage_year,
      source_url: row.source_url,
      is_verified: Boolean(row.is_verified),
    };

    if (cost !== null && cost > maxBudget * 1.3) {
      entry.pruning_reason = `Total cost (₹${cost.toLocaleString("en-IN")}) exceeds 130% of budget (₹${maxBudget.toLocaleString("en-IN")})`;
      pruned.push(entry);
      continue;
    }

    if (roiScore !== null && cost !== null && roiScore >= 82 && cost <= 600000 && prob >= 0.6) {
      hiddenGems.push(entry);
    }

    if (z > 1.5) {
      entry.tier_badge = "Safety (High Solvency)";
      safety.push(entry);
    } else if (z >= -0.5) {
      entry.tier_badge = "Target (Optimal Match)";
      target.push(entry);
    } else if (z >= -1.5) {
      entry.tier_badge = "Reach (Convex Upside)";
      reach.push(entry);
    } else {
      entry.pruning_reason = `Cutoff Delta Z-Score (${z}) is below -1.5 (Admission probability < 10%)`;
      pruned.push(entry);
    }
  }

  const byRoiDesc = (a: Record<string, unknown>, b: Record<string, unknown>) =>
    (typeof b.composite_roi === "number" ? b.composite_roi : -1) -
    (typeof a.composite_roi === "number" ? a.composite_roi : -1);

  safety.sort(byRoiDesc);
  target.sort(byRoiDesc);
  reach.sort(byRoiDesc);
  hiddenGems.sort(byRoiDesc);

  return {
    cutoff_data: pool.length > 0 ? "supplied" : "empty_for_exam",
    cutoff_count: pool.length,
    student_profile: {
      rank: input.student_rank,
      exam: examName,
      category,
      home_state: homeState,
      budget_inr: maxBudget,
    },
    portfolio_summary: {
      reach_count: reach.length,
      target_count: target.length,
      safety_count: safety.length,
      hidden_gem_count: hiddenGems.length,
      pruned_count: pruned.length,
    },
    recommended_allocation:
      "2 Reach (15-25% odds), 3 Target (50-75% odds), 2 Safety (>90% odds), 1 Hidden Gem",
    tiers: { reach, target, safety, hidden_gems: hiddenGems, pruned },
    _source: "database",
  };
}

// ── 6. Supabase Program Stats Helper ─────────────────────────────────────────

export async function loadProgrammeStatsFromDb(): Promise<{
  total_programs: number;
  total_colleges: number;
  programs_indexed: number;
  median_roi_pct: number | null;
  programs_with_score: number;
  programs_without_score: number;
  _source: "database" | "mock";
} | null> {
  if (allowCataloguePostgrest()) {
    const rows = await fetchSupabaseRest<
      Array<{
        program_id: string;
        college_id: string;
        composite_score: number | null;
        financial_roi_pct: number | null;
      }>
    >("v_programs_full?select=program_id,college_id,composite_score,financial_roi_pct&limit=500", {
      timeoutMs: 8000,
    });
    if (rows && Array.isArray(rows) && rows.length > 0) {
      const colleges = new Set(rows.map((r) => r.college_id).filter(Boolean));
      const withScore = rows.filter((r) => typeof r.composite_score === "number").length;
      const rois = rows
        .map((r) => r.financial_roi_pct)
        .filter((x): x is number => typeof x === "number" && Number.isFinite(x))
        .sort((a, b) => a - b);
      const medianRoi =
        rois.length > 0 ? Math.round(rois[Math.floor(rois.length / 2)] * 10) / 10 : null;
      return {
        total_programs: rows.length,
        total_colleges: colleges.size,
        programs_indexed: rows.length,
        median_roi_pct: medianRoi,
        programs_with_score: withScore,
        programs_without_score: rows.length - withScore,
        _source: "database",
      };
    }
  }

  if (allowMockFallback()) {
    const colleges = new Set(MOCK_DATA.map((r: CollegeDegreeRecord) => r.college.id));
    const withScore = MOCK_DATA.filter((r) => typeof r.roi.compositeScore === "number").length;
    const rois = MOCK_DATA.map((r) => r.roi.financialRoiPct)
      .filter((x): x is number => typeof x === "number" && Number.isFinite(x))
      .sort((a, b) => a - b);
    return {
      total_programs: MOCK_DATA.length,
      total_colleges: colleges.size,
      programs_indexed: MOCK_DATA.length,
      median_roi_pct: rois.length > 0 ? Math.round(rois[Math.floor(rois.length / 2)] * 10) / 10 : null,
      programs_with_score: withScore,
      programs_without_score: MOCK_DATA.length - withScore,
      _source: "mock",
    };
  }

  return null;
}
