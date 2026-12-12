import type { Metadata } from "next";
import { fetchUnifiedCatalog } from "@/lib/catalog";
import { CompareClient } from "@/components/CompareClient";

export const metadata: Metadata = {
  title: "Compare Courses, Universities & Loan EMIs",
  description:
    "Compare tuition fees, programme duration, delivery modes, accreditation, outcomes, and education loan EMIs side by side on VividhEdu.",
};

export const dynamic = "force-dynamic";

export default async function ComparePage() {
  const catalog = await fetchUnifiedCatalog();

  return (
    <CompareClient
      catalogItems={catalog.items}
      sourceState={catalog.source}
    />
  );
}
