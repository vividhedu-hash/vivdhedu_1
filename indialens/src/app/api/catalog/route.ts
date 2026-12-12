import { NextResponse } from "next/server";
import { fetchUnifiedCatalog } from "../../../lib/catalog";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const kind = searchParams.get("kind"); // "course" | "program" | "all"
  const level = searchParams.get("level");
  const mode = searchParams.get("mode");
  const category = searchParams.get("category");
  const field = searchParams.get("field");
  const institution = searchParams.get("institution");
  const maxFeeParam = searchParams.get("max_fee");
  const search = searchParams.get("search");
  const sort = searchParams.get("sort") || "recommended";

  const result = await fetchUnifiedCatalog();
  if (result.source === "unavailable") {
    return NextResponse.json(
      {
        error: "catalog_unavailable",
        _source: "unavailable",
        reason: result.reason || "Could not load the course catalogue.",
      },
      { status: 503 },
    );
  }

  let items = result.items;
  if (kind === "course") items = result.courses;
  else if (kind === "program") items = result.programs;

  if (level && level !== "all") {
    const l = level.toLowerCase();
    items = items.filter((item) => item.level.toLowerCase() === l);
  }
  if (mode && mode !== "all") {
    const m = mode.toLowerCase();
    items = items.filter((item) => item.mode.toLowerCase().includes(m));
  }
  if (category && category !== "all") {
    const c = category.toLowerCase();
    items = items.filter(
      (item) =>
        item.category.toLowerCase().includes(c) ||
        item.level.toLowerCase().includes(c) ||
        item.fieldSlug.toLowerCase().includes(c),
    );
  }
  if (field && field !== "all") {
    const f = field.toLowerCase();
    items = items.filter(
      (item) =>
        item.fieldSlug.toLowerCase().includes(f) ||
        item.category.toLowerCase().includes(f) ||
        item.careerPaths.some((p) => p.toLowerCase().includes(f)),
    );
  }
  if (institution && institution !== "all") {
    const inst = institution.toLowerCase();
    items = items.filter(
      (item) =>
        item.institution.toLowerCase().includes(inst) ||
        item.institutionShort.toLowerCase().includes(inst) ||
        (item.institutionId && item.institutionId.toLowerCase() === inst),
    );
  }
  if (maxFeeParam) {
    const maxFee = Number(maxFeeParam);
    if (Number.isFinite(maxFee) && maxFee > 0) {
      items = items.filter(
        (item) => item.totalFeeInr !== null && item.totalFeeInr <= maxFee,
      );
    }
  }
  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    items = items.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.institution.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.location || "").toLowerCase().includes(q) ||
        item.specialisations.some((s) => s.toLowerCase().includes(q)) ||
        item.careerPaths.some((p) => p.toLowerCase().includes(q)),
    );
  }

  // Deterministic sorting with explicit handling of null values last
  items = [...items].sort((a, b) => {
    switch (sort) {
      case "lowest_fee":
        if (a.totalFeeInr === null && b.totalFeeInr === null) return 0;
        if (a.totalFeeInr === null) return 1;
        if (b.totalFeeInr === null) return -1;
        return a.totalFeeInr - b.totalFeeInr;
      case "highest_fee":
        if (a.totalFeeInr === null && b.totalFeeInr === null) return 0;
        if (a.totalFeeInr === null) return 1;
        if (b.totalFeeInr === null) return -1;
        return b.totalFeeInr - a.totalFeeInr;
      case "shortest":
        return a.durationMonths - b.durationMonths;
      case "popular":
        if (a.nirfRank != null && b.nirfRank != null) return a.nirfRank - b.nirfRank;
        if (a.nirfRank != null) return -1;
        if (b.nirfRank != null) return 1;
        return (b.aiResilienceScore ?? 0) - (a.aiResilienceScore ?? 0);
      case "recommended":
      default: {
        const scoreA = (a.compositeScore ?? a.aiResilienceScore ?? 0);
        const scoreB = (b.compositeScore ?? b.aiResilienceScore ?? 0);
        return scoreB - scoreA;
      }
    }
  });

  return NextResponse.json({
    items,
    total: items.length,
    universities: result.universities,
    _source: result.source,
  });
}
