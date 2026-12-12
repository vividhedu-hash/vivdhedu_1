import { NextResponse } from "next/server";
import { fetchUnifiedCatalog } from "../../../lib/catalog";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const typeFilter = searchParams.get("type");
  const stateFilter = searchParams.get("state");
  const search = searchParams.get("search");
  const mode = searchParams.get("mode");

  const result = await fetchUnifiedCatalog();
  if (result.source === "unavailable") {
    return NextResponse.json(
      {
        error: "universities_unavailable",
        _source: "unavailable",
        reason: result.reason || "University directory could not be loaded.",
      },
      { status: 503 },
    );
  }

  let universities = result.universities;

  if (typeFilter && typeFilter !== "all") {
    const tf = typeFilter.toLowerCase();
    universities = universities.filter((u) => u.collegeType.toLowerCase().includes(tf));
  }
  if (stateFilter && stateFilter !== "all") {
    const sf = stateFilter.toLowerCase();
    universities = universities.filter((u) => u.state.toLowerCase() === sf);
  }
  if (mode && mode !== "all") {
    const mf = mode.toLowerCase();
    universities = universities.filter(
      (u) =>
        u.learningMode.toLowerCase().includes(mf) ||
        u.programs.some((p) => p.mode.toLowerCase().includes(mf)),
    );
  }
  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    universities = universities.filter(
      (u) =>
        u.fullName.toLowerCase().includes(q) ||
        u.shortName.toLowerCase().includes(q) ||
        u.city.toLowerCase().includes(q) ||
        u.state.toLowerCase().includes(q) ||
        u.collegeType.toLowerCase().includes(q) ||
        u.popularSpecialisations.some((sp) => sp.toLowerCase().includes(q)),
    );
  }

  return NextResponse.json({
    universities,
    total: universities.length,
    _source: result.source,
  });
}
