import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { fetchUnifiedCatalog, fetchUniversityById } from "@/lib/catalog";
import { UniversityDetailClient } from "@/components/UniversityDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const res = await fetchUniversityById(params.id);
  if (!res.university) return { title: "University Not Found" };
  return {
    title: `${res.university.fullName} — Courses, Fees & Overview`,
    description: `Explore programmes, verified rankings, fee ranges and admission requirements for ${res.university.fullName} in ${res.university.city}, ${res.university.state}.`,
  };
}

export default async function UniversityDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const [uniRes, catalog] = await Promise.all([
    fetchUniversityById(params.id),
    fetchUnifiedCatalog(),
  ]);

  if (uniRes.source === "unavailable") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold t-text">University profile is unavailable right now</h1>
        <p className="text-sm t-muted">
          Could not load institutional records. Please try again or return to the directory.
        </p>
        <Link href="/universities" className="inline-flex btn-primary text-xs px-5 py-2.5">
          Return to Universities
        </Link>
      </div>
    );
  }

  if (!uniRes.university) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold t-text">University not found</h1>
        <p className="text-sm t-muted">
          This institution was not matched in the current verified directory.
        </p>
        <Link
          href="/universities"
          className="inline-flex btn-primary text-xs px-5 py-2.5 items-center gap-2"
        >
          <ArrowLeft size={14} />
          All Universities
        </Link>
      </div>
    );
  }

  const relatedCourses = catalog.items
    .filter((i) => i.institutionId !== uniRes.university!.id)
    .slice(0, 4);

  return (
    <UniversityDetailClient
      university={uniRes.university}
      relatedCourses={relatedCourses}
    />
  );
}
