import Link from "next/link";

import { CategoryCard } from "@/components/category-card";
import { JsonLd } from "@/components/json-ld";
import { siteConfig } from "@/lib/config";
import { pageMetadata } from "@/lib/seo";
import { getCategoryCounts } from "@/lib/sites";

export const metadata = pageMetadata({
  title: "Categories",
  description:
    "Browse the Handpicked collection by category: design, experiments, data, science, music, reading, code, and culture.",
  path: "/categories",
});

export default function CategoriesPage() {
  const categories = getCategoryCounts();

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Categories",
    itemListElement: categories.map((category, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: category.name,
      url: `${siteConfig.url}/categories/${category.slug}`,
    })),
  };

  return (
    <div className="container-page py-16 sm:py-20">
      <JsonLd data={itemListJsonLd} />

      <header className="max-w-2xl">
        <nav aria-label="Breadcrumb" className="mb-8 text-sm text-muted">
          <ol className="flex items-center gap-2">
            <li>
              <Link href="/" className="hover:text-paper">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-paper">Categories</li>
          </ol>
        </nav>

        <p className="eyebrow">Browse</p>
        <h1 className="display-title mt-6 text-5xl sm:text-6xl">Eight ways to get curious.</h1>
        <p className="mt-5 leading-relaxed text-muted">
          Every site is filed under one category. Pick a mood and start exploring.
        </p>
      </header>

      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((category) => (
          <CategoryCard key={category.slug} category={category} count={category.count} />
        ))}
      </div>
    </div>
  );
}
