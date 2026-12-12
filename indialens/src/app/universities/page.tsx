import type { Metadata } from "next";
import { fetchUnifiedCatalog } from "@/lib/catalog";
import { UniversitiesDirectoryClient } from "@/components/UniversitiesDirectoryClient";

export const metadata: Metadata = {
  title: "Explore Universities & Institutions",
  description:
    "Browse Indian universities, institutes, accreditation details, fee ranges, and available degree programmes on VividhEdu.",
};

export const dynamic = "force-dynamic";

export default async function UniversitiesPage({
  searchParams,
}: {
  searchParams: { mode?: string };
}) {
  const catalog = await fetchUnifiedCatalog();

  return (
    <UniversitiesDirectoryClient
      initialUniversities={catalog.universities}
      initialSource={catalog.source}
      initialMode={searchParams.mode}
      initialError={catalog.reason}
    />
  );
}
