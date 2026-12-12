import { fetchUnifiedCatalog } from "@/lib/catalog";
import { HomepageClient } from "@/components/HomepageClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const catalog = await fetchUnifiedCatalog();

  return (
    <HomepageClient
      initialItems={catalog.items}
      initialUniversities={catalog.universities}
      catalogSource={catalog.source}
      initialError={catalog.reason}
    />
  );
}
