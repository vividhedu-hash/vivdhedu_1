import type { Metadata } from "next";
import { fetchUnifiedCatalog } from "@/lib/catalog";
import { CareersExplorerClient } from "@/components/CareersExplorerClient";

export const metadata: Metadata = {
  title: "Explore Career Pathways & Skills",
  description:
    "Discover career pathways across 10 major domains: skills required, typical degree paths, progression ladders, AI industry shifts, and linked courses.",
};

export const dynamic = "force-dynamic";

export default async function CareersPage({
  searchParams,
}: {
  searchParams: { domain?: string };
}) {
  const catalog = await fetchUnifiedCatalog();

  return (
    <CareersExplorerClient
      catalogItems={catalog.items}
      initialDomainId={searchParams.domain}
    />
  );
}
