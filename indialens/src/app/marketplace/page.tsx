import type { Metadata } from "next";
import { fetchUnifiedCatalog } from "@/lib/catalog";
import { MarketplaceClient } from "@/components/MarketplaceClient";

export const metadata: Metadata = {
  title: "Explore Courses & Programmes",
  description:
    "Browse accredited undergraduate degrees, postgraduate programmes, online courses, certifications and exam preparation on VividhEdu.",
};

export const dynamic = "force-dynamic";

export default async function MarketplacePage({
  searchParams,
}: {
  searchParams: {
    search?: string;
    category?: string;
    level?: string;
    mode?: string;
    field?: string;
    institution?: string;
    tab?: string;
  };
}) {
  const catalog = await fetchUnifiedCatalog();

  return (
    <MarketplaceClient
      initialItems={catalog.items}
      initialSource={catalog.source}
      initialParams={searchParams}
      initialError={catalog.reason}
    />
  );
}
