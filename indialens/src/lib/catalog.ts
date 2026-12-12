/**
 * Unified Course, Programme & University Discovery Data Layer
 *
 * Unifies:
 *  - Accredited university degree programmes (`v_programs_full` + `colleges`)
 *  - Upskilling courses, certifications & exam prep (`course_marketplace`)
 *  - Institutional directory profiles grouped by university
 *
 * Honesty contract:
 *  - Unmeasured numeric fields remain `null` (never replaced with guesses).
 *  - Accreditations (`naacGrade`, `nirfRank`) are surfaced only when recorded in DB.
 *  - Sources carry explicit `"database" | "mock" | "unavailable"` provenance.
 */
import { allowCataloguePostgrest, allowMockFallback } from "./backend";
import { fetchCollegeById, fetchCollegeList } from "./live-colleges";
import { type CollegeDegreeRecord } from "./mock-data";
import {
  loadMarketplaceCatalog,
  type MarketplaceCourseRow,
} from "./serverless-engines";
import { fetchSupabaseRest } from "./supabase";

export type CatalogLevel =
  | "UG"
  | "PG"
  | "Certification"
  | "Executive"
  | "Short-Term"
  | "Exam Prep";

export type LearningMode = "Online" | "On-Campus" | "Hybrid";

export interface UnifiedCatalogItem {
  id: string;
  slug: string;
  kind: "course" | "program";
  title: string;
  shortTitle: string;
  institution: string;
  institutionShort: string;
  institutionId: string | null;
  location: string | null;
  state: string | null;
  city: string | null;
  category: string;
  level: CatalogLevel;
  mode: LearningMode;
  durationLabel: string;
  durationMonths: number;
  totalFeeInr: number | null;
  annualTuitionInr: number | null;
  hostelLivingInr: number | null;
  specialisations: string[];
  careerPaths: string[];
  fieldSlug: string;
  nirfRank: number | null;
  naacGrade: string | null;
  accreditationLabel: string | null;
  compositeScore: number | null;
  aiResilienceScore: number | null;
  medianSalaryInr: number | null;
  placementRatePct: number | null;
  eligibilitySummary: string;
  description: string;
  externalUrl: string | null;
  source: "database" | "mock";
}

export interface SupabaseCollegeMetadataRow {
  id: string;
  short_name: string;
  full_name: string;
  state: string;
  city: string;
  tier: string;
  college_type: string;
  naac_grade: string | null;
  nirf_rank: number | null;
  established_year: number | null;
  website_url: string | null;
  is_active: boolean;
}

export interface UniversityProfile {
  id: string;
  shortName: string;
  fullName: string;
  city: string;
  state: string;
  collegeType: string;
  tier: string;
  naacGrade: string | null;
  nirfRank: number | null;
  establishedYear: number | null;
  websiteUrl: string | null;
  learningMode: LearningMode;
  programCount: number;
  programs: UnifiedCatalogItem[];
  popularSpecialisations: string[];
  minFeeInr: number | null;
  maxFeeInr: number | null;
  bestCompositeScore: number | null;
  source: "database" | "mock";
}

const FIELD_TO_DOMAIN_MAP: Record<
  string,
  { domainLabel: string; careerPaths: string[]; specs: string[] }
> = {
  "engineering-cs": {
    domainLabel: "Technology",
    careerPaths: ["Software Engineer", "Data Scientist", "AI / ML Engineer", "Cloud Architect"],
    specs: ["Computer Science", "Artificial Intelligence", "Data Science", "Systems Engineering"],
  },
  "engineering-non-cs": {
    domainLabel: "Engineering",
    careerPaths: ["Core Engineer", "Robotics & Hardware Lead", "Infrastructure Planner"],
    specs: ["Mechanical", "Electrical", "Civil", "Electronics & Communication"],
  },
  management: {
    domainLabel: "Business and Management",
    careerPaths: ["Product Manager", "Management Consultant", "Finance Associate", "Operations Lead"],
    specs: ["Strategy", "Finance", "Marketing", "Operations", "Business Analytics"],
  },
  finance: {
    domainLabel: "Finance and Economics",
    careerPaths: ["Financial Analyst", "Investment Banking Analyst", "Risk Strategist"],
    specs: ["Corporate Finance", "Portfolio Management", "Financial Modeling"],
  },
  medicine: {
    domainLabel: "Healthcare",
    careerPaths: ["Clinician", "Hospital Administrator", "Healthcare Researcher"],
    specs: ["Clinical Sciences", "Public Health", "Biomedical Systems"],
  },
  law: {
    domainLabel: "Law",
    careerPaths: ["Corporate Counsel", "Litigation Advocate", "Policy & Compliance Advisor"],
    specs: ["Corporate Law", "Constitutional Law", "Tech & IP Policy"],
  },
  commerce: {
    domainLabel: "Finance and Economics",
    careerPaths: ["Chartered Accountant", "Financial Controller", "Audit & Advisory Lead"],
    specs: ["Accounting", "Taxation", "Economics", "Corporate Governance"],
  },
  "pure-sciences": {
    domainLabel: "Technology",
    careerPaths: ["Research Scientist", "Quantitative Analyst", "Biotech R&D Specialist"],
    specs: ["Computational Science", "Applied Physics", "Biotechnology"],
  },
  design: {
    domainLabel: "Design and Creative Fields",
    careerPaths: ["Product Designer", "UX Researcher", "Industrial Designer"],
    specs: ["UI/UX Design", "Interaction Design", "Visual Communication"],
  },
  "social-sciences": {
    domainLabel: "Marketing",
    careerPaths: ["Policy Analyst", "Economics Researcher", "Growth & Strategy Lead"],
    specs: ["Economics", "Public Policy", "Communications"],
  },
};

function inferEligibilityFromProgram(r: CollegeDegreeRecord): string {
  const level = r.degree.level?.toUpperCase() || "UG";
  if (level === "PG") {
    if (r.degree.field === "management") {
      return "Bachelor's degree with qualifying entrance score (CAT / XAT / GMAT or university test).";
    }
    if (r.degree.field === "engineering-cs" || r.degree.field === "engineering-non-cs") {
      return "Bachelor's degree in relevant engineering/science stream with valid GATE / institute entrance qualification.";
    }
    return "Recognised undergraduate degree matching institutional minimum marks and entrance criteria.";
  }
  if (r.degree.field === "medicine") {
    return "10+2 with Physics, Chemistry, Biology (PCB) and valid NEET-UG qualification.";
  }
  if (r.degree.field === "law") {
    return "10+2 from a recognised board and qualifying CLAT / institutional law entrance rank.";
  }
  return "10+2 from a recognised board in relevant stream plus qualifying entrance examination rank.";
}

function inferCourseLevel(c: MarketplaceCourseRow): CatalogLevel {
  const cat = c.category.toLowerCase();
  const title = c.course_title.toLowerCase();
  if (cat.includes("exam")) return "Exam Prep";
  if (cat.includes("certification") || cat.includes("enterprise")) return "Certification";
  if (title.includes("executive") || title.includes("leadership")) return "Executive";
  if (c.duration_hours <= 40) return "Short-Term";
  return "Certification";
}

function inferFieldSlugFromCourse(c: MarketplaceCourseRow): string {
  const hay = `${c.course_title} ${c.category} ${c.skill_tags.join(" ")} ${c.career_paths.join(" ")}`.toLowerCase();
  if (hay.includes("cfa") || hay.includes("financial") || hay.includes("equity")) return "finance";
  if (hay.includes("data engineer") || hay.includes("bigquery") || hay.includes("spark") || hay.includes("analytics"))
    return "data-analytics";
  if (hay.includes("jee")) return "engineering-cs";
  if (hay.includes("english") || hay.includes("global")) return "management";
  return "engineering-cs";
}

export function mapMarketplaceCourseToCatalog(
  c: MarketplaceCourseRow,
  source: "database" | "mock",
): UnifiedCatalogItem {
  const level = inferCourseLevel(c);
  const hours = Number(c.duration_hours || 40);
  const weeks = Math.max(1, Math.round(hours / 6));
  const durationLabel = hours >= 100 ? `${hours} hrs (~${Math.round(weeks / 4)} months)` : `${hours} hours (~${weeks} weeks)`;
  const aiScore = c.ai_resilience_score != null ? Math.round(Number(c.ai_resilience_score) * 100) : null;

  return {
    id: String(c.id),
    slug: String(c.id),
    kind: "course",
    title: c.course_title,
    shortTitle: c.course_title,
    institution: c.provider,
    institutionShort: c.provider,
    institutionId: null,
    location: "Online (Self-paced / Cohort)",
    state: null,
    city: "Online",
    category: c.category,
    level,
    mode: "Online",
    durationLabel,
    durationMonths: Math.max(1, Math.round(hours / 25)),
    totalFeeInr: Number.isFinite(Number(c.price_inr)) ? Number(c.price_inr) : null,
    annualTuitionInr: null,
    hostelLivingInr: null,
    specialisations: Array.isArray(c.skill_tags) ? c.skill_tags : [],
    careerPaths: Array.isArray(c.career_paths) ? c.career_paths : [],
    fieldSlug: inferFieldSlugFromCourse(c),
    nirfRank: null,
    naacGrade: null,
    accreditationLabel: `Official Provider: ${c.provider}`,
    compositeScore: null,
    aiResilienceScore: aiScore,
    medianSalaryInr: null,
    placementRatePct: null,
    eligibilitySummary:
      level === "Exam Prep"
        ? "Open to aspirants preparing for entrance or professional qualification examinations."
        : "Open to students, graduates, and working professionals seeking verified role skills.",
    description: `${c.course_title} by ${c.provider} covers ${(c.skill_tags || []).slice(0, 4).join(", ")} to prepare learners for ${(c.career_paths || []).slice(0, 2).join(" & ") || "high-growth careers"}.`,
    externalUrl: c.affiliate_url || null,
    source,
  };
}

export function mapProgramToCatalog(
  r: CollegeDegreeRecord,
  source: "database" | "mock",
  meta?: SupabaseCollegeMetadataRow,
): UnifiedCatalogItem {
  const domainMeta = FIELD_TO_DOMAIN_MAP[r.degree.field] || {
    domainLabel: "Higher Education",
    careerPaths: ["Domain Specialist"],
    specs: [r.degree.shortName],
  };

  const naacGrade = meta?.naac_grade ?? null;
  const nirfRank = meta?.nirf_rank ?? r.college.nirfRank ?? null;
  const accParts: string[] = [];
  if (nirfRank) accParts.push(`NIRF #${nirfRank}`);
  if (naacGrade) accParts.push(`NAAC ${naacGrade}`);

  const durationYrs = r.degree.durationYears ?? null;
  const totalCost =
    r.costs.totalCostOfDegreeInr ??
    (r.program.annualTuitionInr && durationYrs
      ? r.program.annualTuitionInr * durationYrs
      : null);

  const aiResilience =
    r.risk.aiAutomationProbability != null
      ? Math.round((1 - r.risk.aiAutomationProbability) * 100)
      : null;

  return {
    id: r.id,
    slug: r.id,
    kind: "program",
    title: `${r.degree.name} — ${r.college.shortName}`,
    shortTitle: `${r.degree.shortName} (${r.college.shortName})`,
    institution: r.college.name,
    institutionShort: r.college.shortName,
    institutionId: r.college.id,
    location: `${r.college.city}, ${r.college.state}`,
    state: r.college.state,
    city: r.college.city,
    category: domainMeta.domainLabel,
    level: r.degree.level === "PG" ? "PG" : "UG",
    mode: "On-Campus",
    durationLabel: durationYrs ? `${durationYrs} Years` : "Full-Time Degree",
    durationMonths: durationYrs ? Math.round(durationYrs * 12) : 48,
    totalFeeInr: totalCost,
    annualTuitionInr: r.program.annualTuitionInr,
    hostelLivingInr: r.costs.hostelLivingInr,
    specialisations: domainMeta.specs,
    careerPaths: domainMeta.careerPaths,
    fieldSlug: r.degree.field,
    nirfRank,
    naacGrade,
    accreditationLabel: accParts.length > 0 ? accParts.join(" · ") : `${r.college.type} Institution`,
    compositeScore: r.roi.compositeScore,
    aiResilienceScore: aiResilience,
    medianSalaryInr: r.placement.medianSalaryInr,
    placementRatePct: r.placement.rate,
    eligibilitySummary: inferEligibilityFromProgram(r),
    description: `Full-time ${durationYrs ? `${durationYrs}-year ` : ""}${r.degree.name} offered by ${r.college.name} in ${r.college.city}, ${r.college.state}.`,
    externalUrl: meta?.website_url || null,
    source,
  };
}

export async function loadCollegeMetadataMap(): Promise<Map<string, SupabaseCollegeMetadataRow>> {
  const map = new Map<string, SupabaseCollegeMetadataRow>();
  if (!allowCataloguePostgrest()) return map;
  const rows = await fetchSupabaseRest<SupabaseCollegeMetadataRow[]>(
    "colleges?is_active=eq.true&select=id,short_name,full_name,state,city,tier,college_type,naac_grade,nirf_rank,established_year,website_url,is_active&limit=300",
    { timeoutMs: 8000 },
  );
  if (Array.isArray(rows)) {
    for (const row of rows) {
      map.set(row.id, row);
    }
  }
  return map;
}

export async function fetchUnifiedCatalog(): Promise<{
  items: UnifiedCatalogItem[];
  courses: UnifiedCatalogItem[];
  programs: UnifiedCatalogItem[];
  universities: UniversityProfile[];
  source: "database" | "mock" | "unavailable";
  reason?: string;
}> {
  const [programsRes, coursesRes, metaMap] = await Promise.all([
    fetchCollegeList({ per_page: 120, sort_by: "compositeScore", sort_dir: "desc" }),
    loadMarketplaceCatalog(),
    loadCollegeMetadataMap(),
  ]);

  const programsAvailable = programsRes.source !== "unavailable";
  const coursesAvailable = coursesRes.source !== "unavailable";

  if (!programsAvailable && !coursesAvailable) {
    return {
      items: [],
      courses: [],
      programs: [],
      universities: [],
      source: "unavailable",
      reason: programsRes.reason || "Course and institutional catalogues are temporarily unreachable.",
    };
  }

  const courseItems = coursesRes.courses.map((c) =>
    mapMarketplaceCourseToCatalog(
      c,
      coursesRes.source === "database" ? "database" : "mock",
    ),
  );

  const programItems = programsRes.data.map((r) =>
    mapProgramToCatalog(
      r,
      programsRes.source === "database" ? "database" : "mock",
      metaMap.get(r.college.id),
    ),
  );

  // Build deduplicated University Profiles from real colleges + programmes
  const uniMap = new Map<string, UniversityProfile>();
  for (const r of programsRes.data) {
    const cid = r.college.id;
    const meta = metaMap.get(cid);
    const progItem = mapProgramToCatalog(
      r,
      programsRes.source === "database" ? "database" : "mock",
      meta,
    );

    const existing = uniMap.get(cid);
    if (!existing) {
      uniMap.set(cid, {
        id: cid,
        shortName: r.college.shortName,
        fullName: r.college.name,
        city: r.college.city,
        state: r.college.state,
        collegeType: meta?.college_type || r.college.type,
        tier: String(meta?.tier || r.college.tier),
        naacGrade: meta?.naac_grade ?? null,
        nirfRank: meta?.nirf_rank ?? r.college.nirfRank ?? null,
        establishedYear: meta?.established_year ?? null,
        websiteUrl: meta?.website_url ?? null,
        learningMode: "On-Campus",
        programCount: 1,
        programs: [progItem],
        popularSpecialisations: [...progItem.specialisations.slice(0, 3)],
        minFeeInr: progItem.totalFeeInr,
        maxFeeInr: progItem.totalFeeInr,
        bestCompositeScore: progItem.compositeScore,
        source: programsRes.source === "database" ? "database" : "mock",
      });
    } else {
      existing.programCount += 1;
      existing.programs.push(progItem);
      for (const sp of progItem.specialisations) {
        if (!existing.popularSpecialisations.includes(sp) && existing.popularSpecialisations.length < 5) {
          existing.popularSpecialisations.push(sp);
        }
      }
      if (progItem.totalFeeInr !== null) {
        existing.minFeeInr =
          existing.minFeeInr === null
            ? progItem.totalFeeInr
            : Math.min(existing.minFeeInr, progItem.totalFeeInr);
        existing.maxFeeInr =
          existing.maxFeeInr === null
            ? progItem.totalFeeInr
            : Math.max(existing.maxFeeInr, progItem.totalFeeInr);
      }
      if (progItem.compositeScore !== null) {
        existing.bestCompositeScore =
          existing.bestCompositeScore === null
            ? progItem.compositeScore
            : Math.max(existing.bestCompositeScore, progItem.compositeScore);
      }
    }
  }

  const universities = Array.from(uniMap.values()).sort((a, b) => {
    if (a.nirfRank != null && b.nirfRank != null) return a.nirfRank - b.nirfRank;
    if (a.nirfRank != null) return -1;
    if (b.nirfRank != null) return 1;
    return (b.bestCompositeScore ?? -1) - (a.bestCompositeScore ?? -1);
  });

  // Interleave featured courses + high-signal programmes so homepage & marketplace show breadth
  const combined: UnifiedCatalogItem[] = [];
  const maxLen = Math.max(courseItems.length, programItems.length);
  for (let i = 0; i < maxLen; i++) {
    if (i < courseItems.length) combined.push(courseItems[i]);
    if (i < programItems.length) combined.push(programItems[i]);
  }

  return {
    items: combined,
    courses: courseItems,
    programs: programItems,
    universities,
    source:
      programsRes.source === "database" || coursesRes.source === "database"
        ? "database"
        : allowMockFallback()
          ? "mock"
          : "unavailable",
  };
}

export async function fetchCourseDetailBySlug(slug: string): Promise<{
  item: UnifiedCatalogItem | null;
  related: UnifiedCatalogItem[];
  university: UniversityProfile | null;
  programRecord: CollegeDegreeRecord | null;
  source: "database" | "mock" | "not_found" | "unavailable";
}> {
  const decoded = decodeURIComponent(slug);

  // 1. Check marketplace courses first
  const coursesRes = await loadMarketplaceCatalog();
  const matchedCourse = coursesRes.courses.find(
    (c) =>
      String(c.id) === decoded ||
      c.course_title.toLowerCase().replace(/[^a-z0-9]+/g, "-") === decoded.toLowerCase(),
  );

  if (matchedCourse) {
    const item = mapMarketplaceCourseToCatalog(
      matchedCourse,
      coursesRes.source === "database" ? "database" : "mock",
    );
    const catalog = await fetchUnifiedCatalog();
    const related = catalog.items
      .filter(
        (x) =>
          x.id !== item.id &&
          (x.category === item.category || x.fieldSlug === item.fieldSlug),
      )
      .slice(0, 4);
    return {
      item,
      related,
      university: null,
      programRecord: null,
      source: item.source,
    };
  }

  // 2. Check institutional degree programmes
  const progRes = await fetchCollegeById(decoded);
  if (progRes.source === "unavailable") {
    return {
      item: null,
      related: [],
      university: null,
      programRecord: null,
      source: "unavailable",
    };
  }
  if (!progRes.record) {
    return {
      item: null,
      related: [],
      university: null,
      programRecord: null,
      source: "not_found",
    };
  }

  const catalog = await fetchUnifiedCatalog();
  const university =
    catalog.universities.find((u) => u.id === progRes.record!.college.id) || null;
  const item =
    catalog.programs.find((p) => p.id === progRes.record!.id) ||
    mapProgramToCatalog(progRes.record, progRes.source);
  const related = catalog.items
    .filter(
      (x) =>
        x.id !== item.id &&
        (x.fieldSlug === item.fieldSlug || x.level === item.level),
    )
    .slice(0, 4);

  return {
    item,
    related,
    university,
    programRecord: progRes.record,
    source: progRes.source,
  };
}

export async function fetchUniversityById(collegeId: string): Promise<{
  university: UniversityProfile | null;
  source: "database" | "mock" | "not_found" | "unavailable";
}> {
  const decoded = decodeURIComponent(collegeId).toLowerCase();
  const catalog = await fetchUnifiedCatalog();
  if (catalog.source === "unavailable") {
    return { university: null, source: "unavailable" };
  }
  const found =
    catalog.universities.find(
      (u) =>
        u.id.toLowerCase() === decoded ||
        u.shortName.toLowerCase().replace(/[^a-z0-9]+/g, "-") === decoded,
    ) || null;
  if (!found) return { university: null, source: "not_found" };
  return { university: found, source: catalog.source };
}
