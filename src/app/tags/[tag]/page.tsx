import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { SiteCard } from "@/components/site-card";
import { pageMetadata } from "@/lib/seo";
import { getCategories, getSitesByTag, getTags } from "@/lib/sites";

type TagPageProps = {
  params: Promise<{ tag: string }>;
};

// Every tag with sites is prerendered by generateStaticParams, so this page has
// no param-independent shell to stream. Opt out of instant-navigation validation.
export const instant = false;

export function generateStaticParams() {
  return getTags().map(({ tag }) => ({ tag }));
}

export async function generateMetadata({ params }: TagPageProps): Promise<Metadata> {
  const { tag } = await params;
  const count = getSitesByTag(tag).length;

  if (count === 0) {
    return { title: "Tag not found" };
  }

  const base = pageMetadata({
    title: `Sites tagged “${tag}”`,
    description: `${count} ${count === 1 ? "site" : "sites"} tagged “${tag}” in the Handpicked collection.`,
    path: `/tags/${tag}`,
  });

  // Tag pages are useful for navigation but thin for search, so keep them out of the index.
  return { ...base, robots: { index: false, follow: true } };
}

export default async function TagPage({ params }: TagPageProps) {
  const { tag } = await params;
  const sites = getSitesByTag(tag);

  if (sites.length === 0) {
    notFound();
  }

  const categoryNames = new Map(getCategories().map((category) => [category.slug, category.name]));

  return (
    <div className="container-page py-16 sm:py-20">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="hover:text-paper">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/sites" className="hover:text-paper">
              All sites
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="text-paper">#{tag}</li>
        </ol>
      </nav>

      <header className="mt-10 max-w-2xl">
        <p className="eyebrow">Tag</p>
        <h1 className="display-title mt-6 text-5xl sm:text-6xl">
          Sites tagged <em className="italic-display text-lime">#{tag}</em>
        </h1>
        <p className="mt-5 leading-relaxed text-muted">
          {sites.length} {sites.length === 1 ? "site" : "sites"} in the collection share this tag.
        </p>
      </header>

      <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {sites.map((site, index) => (
          <SiteCard
            key={site.slug}
            site={site}
            categoryLabel={categoryNames.get(site.category) ?? site.category}
            index={index}
          />
        ))}
      </div>
    </div>
  );
}
