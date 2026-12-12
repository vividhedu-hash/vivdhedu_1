import { NextResponse } from "next/server";
import { allowCataloguePostgrest } from "./backend";
import {
  CITY_COLI_INDEX,
  FX_RATES,
  checkPredatoryJournalTS,
  computeSpikeScoreTS,
  evaluateGlobalProgramNpvTS,
  generateAdmissionsPortfolioTS,
  loadGlobalPrograms,
  loadMarketplaceCatalog,
  matchCoursesForStudentTS,
} from "./serverless-engines";
import { fetchSupabaseRest } from "./supabase";

export async function handleServerlessV2(
  subpath: string,
  method: string,
  url: URL,
  rawBody: string | undefined,
): Promise<NextResponse | null> {
  let body: Record<string, unknown> = {};
  if (rawBody) {
    try {
      body = JSON.parse(rawBody) as Record<string, unknown>;
    } catch {
      body = {};
    }
  }

  // ── 1. Course Marketplace ─────────────────────────────────────────────────
  if (subpath === "marketplace/catalog" && method === "GET") {
    const category = url.searchParams.get("category");
    const provider = url.searchParams.get("provider");
    const search = url.searchParams.get("search");
    const maxPriceRaw = url.searchParams.get("max_price");
    const maxPrice = maxPriceRaw ? Number(maxPriceRaw) : null;

    const result = await loadMarketplaceCatalog({ category, provider, search, maxPrice });
    if (result.source === "unavailable") {
      return NextResponse.json(
        {
          error: "catalog_unavailable",
          _source: "unavailable",
          reason: "Course catalog is unavailable in this environment.",
        },
        { status: 503 },
      );
    }
    return NextResponse.json({
      courses: result.courses,
      total: result.total,
      source: result.source,
      _source: result.source,
    });
  }

  if (subpath === "marketplace/recommended" && (method === "GET" || method === "POST")) {
    const targetRole =
      (typeof body.target_role === "string" && body.target_role) ||
      url.searchParams.get("target_role") ||
      "AI Engineer";
    const monthlyBudget =
      Number(body.monthly_budget_inr ?? url.searchParams.get("monthly_budget_inr") ?? 5000) || 5000;
    const studentSkills = Array.isArray(body.student_skills)
      ? body.student_skills.filter((s): s is string => typeof s === "string")
      : (url.searchParams.get("skills") || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);

    const catalog = await loadMarketplaceCatalog();
    if (catalog.source === "unavailable") {
      return NextResponse.json(
        { error: "catalog_unavailable", _source: "unavailable" },
        { status: 503 },
      );
    }

    const matched = matchCoursesForStudentTS(
      catalog.courses,
      studentSkills,
      targetRole,
      monthlyBudget,
    );
    return NextResponse.json({
      target_role: targetRole,
      match_threshold: 0.75,
      matched_courses: matched,
      count: matched.length,
      _source: catalog.source,
    });
  }

  // ── 2. Global Degrees & Cross-Border ROI ──────────────────────────────────
  if (subpath === "global/programs" && method === "GET") {
    const country = url.searchParams.get("country");
    const tier = url.searchParams.get("tier");
    const stemParam = url.searchParams.get("is_stem");
    const isStem = stemParam === "true" ? true : stemParam === "false" ? false : null;

    const result = await loadGlobalPrograms({ country, tier, isStem });
    if (result.source === "unavailable") {
      return NextResponse.json(
        { error: "global_unavailable", _source: "unavailable" },
        { status: 503 },
      );
    }
    return NextResponse.json({
      programs: result.programs,
      total: result.total,
      source: result.source,
      _source: result.source,
    });
  }

  if (subpath === "global/city-benchmarks" && method === "GET") {
    return NextResponse.json({
      cities: CITY_COLI_INDEX,
      fx_rates: FX_RATES,
      _source: "calibrated-engine",
    });
  }

  if (subpath === "global/cross-border-npv" && method === "POST") {
    const result = evaluateGlobalProgramNpvTS({
      university_name: String(body.university_name || "Target University"),
      country: String(body.country || "United States"),
      city: String(body.city || "Atlanta, GA"),
      is_stem_designated: body.is_stem_designated !== false,
      annual_tuition_usd: Number(body.annual_tuition_usd ?? 30000),
      living_cost_annual_usd: Number(body.living_cost_annual_usd ?? 15000),
      median_salary_usd_y1: Number(body.median_salary_usd_y1 ?? 115000),
      duration_years: Number(body.duration_years ?? 2.0),
    });
    return NextResponse.json(result);
  }

  // ── 3. Admissions Cutoffs & Match Portfolio ───────────────────────────────
  if (subpath === "admissions/portfolio" && method === "POST") {
    const rank = Number(body.student_rank ?? body.rank ?? 15000);
    if (!Number.isFinite(rank) || rank <= 0) {
      return NextResponse.json(
        { error: "bad_request", reason: "Provide a valid positive rank." },
        { status: 400 },
      );
    }
    const portfolio = await generateAdmissionsPortfolioTS({
      student_rank: rank,
      exam_name: typeof body.exam_name === "string" ? body.exam_name : undefined,
      category: typeof body.category === "string" ? body.category : undefined,
      home_state: typeof body.home_state === "string" ? body.home_state : undefined,
      max_budget_inr:
        typeof body.max_budget_inr === "number" ? body.max_budget_inr : undefined,
      preferred_field:
        typeof body.preferred_field === "string" ? body.preferred_field : null,
    });
    if (!portfolio) {
      return NextResponse.json(
        {
          error: "admissions_unavailable",
          _source: "unavailable",
          reason: "Could not load cutoff records from Supabase.",
        },
        { status: 503 },
      );
    }
    return NextResponse.json(portfolio);
  }

  if (subpath === "admissions/cutoffs" && method === "GET") {
    if (!allowCataloguePostgrest()) {
      return NextResponse.json(
        { error: "admissions_unavailable", _source: "unavailable" },
        { status: 503 },
      );
    }
    const exam = url.searchParams.get("exam");
    const endpoint = exam
      ? `cutoffs?select=*&exam=eq.${encodeURIComponent(exam)}&limit=100`
      : "cutoffs?select=*&limit=100";
    const rows = await fetchSupabaseRest<Array<{ is_verified?: boolean }>>(endpoint, {
      timeoutMs: 8000,
    });
    if (!rows) {
      return NextResponse.json(
        { error: "admissions_unavailable", _source: "unavailable" },
        { status: 503 },
      );
    }
    return NextResponse.json({
      data: rows,
      total: rows.length,
      verified: rows.filter((r) => Boolean(r.is_verified)).length,
      _source: "database",
    });
  }

  // ── 4. Portfolio Spike & Journal Check ────────────────────────────────────
  if (subpath === "portfolio/compute-spike" && method === "POST") {
    const activities = Array.isArray(body.activities)
      ? (body.activities as Array<{
          rarity_factor?: number;
          external_validation?: number;
          months_invested?: number;
          major_alignment?: number;
        }>)
      : [];
    const targetMajor =
      typeof body.target_major === "string" ? body.target_major : "Computer Science";
    return NextResponse.json(computeSpikeScoreTS(activities, targetMajor));
  }

  if (subpath === "portfolio/check-preprint" && method === "POST") {
    const journalName = String(body.journal_name || "");
    return NextResponse.json(checkPredatoryJournalTS(journalName));
  }

  if (subpath === "portfolio/milestones" && method === "GET") {
    const grade = Number(url.searchParams.get("grade") ?? 11);
    const frameworks: Record<number, { phase: string; priorities: string[] }> = {
      9: {
        phase: "Grade 9 — Broad Exploration & Fundamentals",
        priorities: [
          "Foundational algorithms, writing, and quantitative problem solving",
          "3 diverse exploratory projects across Technology, Sciences, and Business",
          "Strong classroom academic standing",
        ],
      },
      10: {
        phase: "Grade 10 — Focus Selection & Regional Validation",
        priorities: [
          "Choose a clear primary focus area for projects or competitions",
          "Participate in recognised national Olympiads, fairs, or hackathons",
          "Ship a public open-source tool, research essay, or civic initiative",
        ],
      },
      11: {
        phase: "Grade 11 — Deep Project Spike & Research Execution",
        priorities: [
          "Complete a substantive mentored project or independent research paper",
          "Validate work through peer-reviewed forums or selective competitions",
          "Build an authentic portfolio aligning entrance exam prep with real skill artifacts",
        ],
      },
      12: {
        phase: "Grade 12 — Applications, Interviews & Shortlist Strategy",
        priorities: [
          "Frame portfolio achievements clearly in interviews and SOPs",
          "Maintain Safety, Target, and Reach institutional shortlists within budget",
          "Complete scholarship and entrance exam timelines early",
        ],
      },
    };
    const chosen = frameworks[grade] || frameworks[11];
    return NextResponse.json({ grade, ...chosen, _source: "calibrated-engine" });
  }

  return null;
}
