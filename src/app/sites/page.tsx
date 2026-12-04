import { AdSlot } from "@/components/ad-slot";
import { Gallery } from "@/components/gallery";
import { JsonLd } from "@/components/json-ld";
import { siteConfig } from "@/lib/config";
import { pageMetadata } from "@/lib/seo";
import { getCategoryCounts, getSites } from "@/lib/sites";

export const metadata = pageMetadata({
  title: "All sites",
  description: `Browse every site in the ${siteConfig.name} collection. Search by name, tag, or description, then filter by category.`,
  path: "/sites",
});

export default function SitesPage() {
  const sites = getSites();
  const categories = getCategoryCounts().map((category) => ({
    slug: category.slug,
    name: category.name,
    count: category.count,
    accent: category.accent,
  }));

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "All sites",
    numberOfItems: sites.length,
    itemListElement: sites.map((site, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: site.name,
      url: `${siteConfig.url}/sites/${site.slug}`,
    })),
  };

  return (
    <div className="container-page py-16 sm:py-20">
      <JsonLd data={itemListJsonLd} />

      <header className="max-w-2xl">
        <p className="eyebrow">The collection</p>
        <h1 className="display-title mt-6 text-5xl sm:text-6xl">Every site, in one place.</h1>
        <p className="mt-5 leading-relaxed text-muted">
          {sites.length} hand-picked sites and counting. Search by name, tagline, or tag, then
          narrow things down by category.
        </p>
      </header>

      <div className="mt-12">
        <Gallery sites={sites} categories={categories} />
      </div>

      <div className="mt-16">
        <AdSlot label="Advertisement" />
      </div>
    </div>
  );
}
