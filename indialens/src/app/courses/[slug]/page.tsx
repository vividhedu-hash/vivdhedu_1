import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { fetchCourseDetailBySlug } from "@/lib/catalog";
import { CourseDetailClient } from "@/components/CourseDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const detail = await fetchCourseDetailBySlug(params.slug);
  if (!detail.item) {
    return { title: "Course Not Found" };
  }
  return {
    title: `${detail.item.title} | ${detail.item.institution}`,
    description: detail.item.description,
  };
}

export default async function CourseDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const detail = await fetchCourseDetailBySlug(params.slug);

  if (detail.source === "unavailable") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold t-text">Course details are temporarily unavailable</h1>
        <p className="text-sm t-muted">
          The live catalogue could not be reached. Please retry in a moment or return to the marketplace.
        </p>
        <div className="flex justify-center gap-3">
          <Link href="/marketplace" className="btn-primary text-xs px-5 py-2.5">
            Explore All Courses
          </Link>
        </div>
      </div>
    );
  }

  if (!detail.item) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold t-text">Course not found</h1>
        <p className="text-sm t-muted">
          This course or programme could not be matched in our verified directory.
        </p>
        <Link href="/marketplace" className="inline-flex btn-primary text-xs px-5 py-2.5 items-center gap-2">
          <ArrowLeft size={14} />
          Return to Marketplace
        </Link>
      </div>
    );
  }

  return (
    <CourseDetailClient
      item={detail.item}
      related={detail.related}
      university={detail.university}
      programRecord={detail.programRecord}
    />
  );
}
