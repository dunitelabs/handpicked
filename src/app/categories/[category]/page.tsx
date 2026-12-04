import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ArrowRightIcon } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { SiteCard } from "@/components/site-card";
import { siteConfig } from "@/lib/config";
import { pageMetadata } from "@/lib/seo";
import { getCategories, getCategory, getSitesByCategory } from "@/lib/sites";

type CategoryPageProps = {
  params: Promise<{ category: string }>;
};

// Every valid category is prerendered by generateStaticParams, so this page has
// no param-independent shell to stream. Opt out of instant-navigation validation.
export const instant = false;

export function generateStaticParams() {
  return getCategories().map((category) => ({ category: category.slug }));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { category: slug } = await params;
  const category = getCategory(slug);

  if (!category) {
    return { title: "Category not found" };
  }

  const count = getSitesByCategory(slug).length;

  return pageMetadata({
    title: category.name,
    description: `${category.description} Explore ${count} hand-picked ${count === 1 ? "site" : "sites"} in the ${category.name} category on ${siteConfig.name}.`,
    path: `/categories/${category.slug}`,
  });
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { category: slug } = await params;
  const category = getCategory(slug);

  if (!category) {
    notFound();
  }

  const sites = getSitesByCategory(slug);
  const otherCategories = getCategories().filter((item) => item.slug !== slug);

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
      {
        "@type": "ListItem",
        position: 2,
        name: "Categories",
        item: `${siteConfig.url}/categories`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: category.name,
        item: `${siteConfig.url}/categories/${category.slug}`,
      },
    ],
  };

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${category.name} — ${siteConfig.name}`,
    description: category.description,
    url: `${siteConfig.url}/categories/${category.slug}`,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: sites.length,
      itemListElement: sites.map((site, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: site.name,
        url: `${siteConfig.url}/sites/${site.slug}`,
      })),
    },
  };

  return (
    <div className="container-page py-16 sm:py-20">
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={collectionJsonLd} />

      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="hover:text-paper">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/categories" className="hover:text-paper">
              Categories
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="text-paper">{category.name}</li>
        </ol>
      </nav>

      <header className="mt-10 max-w-2xl">
        <div className="flex items-center gap-3">
          <span
            className="h-3 w-3 rounded-full"
            style={{ background: category.accent }}
            aria-hidden="true"
          />
          <span className="font-mono text-[11px] tracking-[0.16em] text-muted uppercase">
            {sites.length} {sites.length === 1 ? "site" : "sites"}
          </span>
        </div>
        <h1 className="display-title mt-5 text-5xl sm:text-6xl">{category.name}</h1>
        <p className="mt-5 leading-relaxed text-muted">{category.description}</p>
      </header>

      {sites.length > 0 ? (
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {sites.map((site, index) => (
            <SiteCard
              key={site.slug}
              site={site}
              categoryLabel={category.name}
              index={index}
              priority={index < 3}
            />
          ))}
        </div>
      ) : (
        <p className="mt-12 text-muted">No sites in this category yet. Be the first to add one.</p>
      )}

      <section className="mt-20 border-t border-line/70 pt-10">
        <h2 className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
          Keep browsing
        </h2>
        <div className="mt-5 flex flex-wrap gap-2">
          {otherCategories.map((item) => (
            <Link key={item.slug} href={`/categories/${item.slug}`} className="filter-chip">
              {item.name}
              <ArrowRightIcon className="h-3 w-3" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
