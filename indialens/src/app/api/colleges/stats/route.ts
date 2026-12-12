import { NextResponse } from "next/server";
import { MOCK_DATA, finiteOrNull } from "../../../../lib/mock-data";
import { allowMockFallback, fetchBackend, unavailablePayload } from "../../../../lib/backend";
import { loadProgrammeStatsFromDb } from "../../../../lib/serverless-engines";

export const dynamic = "force-dynamic";

/**
 * Median over the programs that actually have a score, plus an explicit count
 * of how many do not. Reporting a median with no coverage figure is how a
 * partial dataset silently presents itself as a complete one.
 */
function scoreSummary(raw: Array<number | null | undefined>) {
  const measured = raw
    .map(finiteOrNull)
    .filter((s): s is number => s != null)
    .sort((a, b) => a - b);
  return {
    median_roi_pct: measured.length > 0 ? measured[Math.floor(measured.length / 2)] : null,
    programs_with_score: measured.length,
    programs_without_score: raw.length - measured.length,
  };
}

export async function GET() {
  const resp = await fetchBackend("/api/colleges/stats", {
    timeoutMs: 8000,
    next: { revalidate: 120 },
  });
  if (resp?.ok) {
    return NextResponse.json(await resp.json());
  }

  const dbStats = await loadProgrammeStatsFromDb();
  if (dbStats) {
    return NextResponse.json({
      total_programs: dbStats.total_programs,
      total_colleges: dbStats.total_colleges,
      programs_indexed: dbStats.programs_indexed,
      median_roi_pct: dbStats.median_roi_pct,
      programs_with_score: dbStats.programs_with_score,
      programs_without_score: dbStats.programs_without_score,
      last_updated: null,
      model_version: dbStats._source === "database" ? "v2.0-postgrest" : "v1.0-seed",
      synthetic: dbStats._source !== "database",
      _source: dbStats._source,
    });
  }

  if (allowMockFallback()) {
    const summary = scoreSummary(MOCK_DATA.map((r) => r.roi.compositeScore));
    const colleges = new Set(MOCK_DATA.map((r) => r.college.id));
    return NextResponse.json({
      total_programs: MOCK_DATA.length,
      total_colleges: colleges.size,
      programs_indexed: MOCK_DATA.length,
      median_roi_pct: summary.median_roi_pct,
      programs_with_score: summary.programs_with_score,
      programs_without_score: summary.programs_without_score,
      last_updated: null,
      model_version: "v1.0-seed",
      synthetic: true,
      _source: "mock",
    });
  }

  return NextResponse.json(
    {
      programs_indexed: null,
      median_roi_pct: null,
      programs_with_score: null,
      programs_without_score: null,
      last_updated: null,
      model_version: null,
      ...unavailablePayload("Programme statistics unavailable — the analytics API did not answer."),
    },
    { status: 503 },
  );
}
