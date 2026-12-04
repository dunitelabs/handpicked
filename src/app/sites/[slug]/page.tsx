import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";

import { AdSlot } from "@/components/ad-slot";
import { ArrowUpRightIcon } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { SectionHeading } from "@/components/section-heading";
import { ShareButton } from "@/components/share-button";
import { SiteCard } from "@/components/site-card";
import { SitePreview } from "@/components/site-preview";
import { siteConfig } from "@/lib/config";
import { pageMetadata } from "@/lib/seo";
import { getCategory, getRelatedSites, getSite, getSites } from "@/lib/sites";
import { formatDate, getDomain, getPreviewSources } from "@/lib/utils";

type SitePageProps = {
  params: Promise<{ slug: string }>;
};

// Every valid slug is prerendered by generateStaticParams, so this page has no
// param-independent shell to stream. Opt out of instant-navigation validation.
export const instant = false;

export function generateStaticParams() {
  return getSites().map((site) => ({ slug: site.slug }));
}

export async function generateMetadata({ params }: SitePageProps): Promise<Metadata> {
  const { slug } = await params;
  const site = getSite(slug);

  if (!site) {
    return { title: "Site not found" };
  }

  const base = pageMetadata({
    title: site.name,
    description: `${site.tagline} ${site.description}`,
    path: `/sites/${site.slug}`,
    openGraphType: "article",
    publishedTime: `${site.addedAt}T00:00:00.000Z`,
  });

  return { ...base, keywords: [...site.tags, site.name, "web design inspiration"] };
}

export default async function SitePage({ params }: SitePageProps) {
  const { slug } = await params;
  const site = getSite(slug);

  if (!site) {
    notFound();
  }

  const category = getCategory(site.category);
  const related = getRelatedSites(site, 3);
  const domain = getDomain(site.url);
  const sources = getPreviewSources(site);

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
      { "@type": "ListItem", position: 2, name: "All sites", item: `${siteConfig.url}/sites` },
      {
        "@type": "ListItem",
        position: 3,
        name: category?.name ?? site.category,
        item: `${siteConfig.url}/categories/${site.category}`,
      },
      {
        "@type": "ListItem",
        position: 4,
        name: site.name,
        item: `${siteConfig.url}/sites/${site.slug}`,
      },
    ],
  };

  const siteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.name,
    url: site.url,
    description: `${site.tagline} ${site.description}`,
    inLanguage: "en",
    image: `${siteConfig.url}/sites/${site.slug}/opengraph-image`,
    isPartOf: { "@type": "WebSite", name: siteConfig.name, url: siteConfig.url },
  };

  return (
    <article className="container-page py-12 sm:py-16">
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={siteJsonLd} />

      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="hover:text-paper">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href={`/categories/${site.category}`} className="hover:text-paper">
              {category?.name ?? site.category}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="text-paper">{site.name}</li>
        </ol>
      </nav>

      <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-start">
        <div className="order-2 lg:order-1">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={`/categories/${site.category}`}
              className="font-mono text-[11px] tracking-[0.16em] text-muted uppercase hover:text-paper"
            >
              {category?.name ?? site.category}
            </Link>
            {site.featured ? (
              <span className="rounded-full border border-lime/30 bg-lime/10 px-2 py-0.5 font-mono text-[10px] tracking-wider text-lime uppercase">
                Featured
              </span>
            ) : null}
          </div>

          <h1 className="display-title mt-5 text-5xl sm:text-6xl">{site.name}</h1>
          <p className="mt-5 text-xl text-paper/90">{site.tagline}</p>
          <p className="mt-5 text-lg leading-relaxed text-muted">{site.description}</p>

          {site.note ? (
            <blockquote className="mt-7 border-l-2 border-lime/60 pl-4 text-base leading-relaxed text-paper/90 italic">
              {site.note}
            </blockquote>
          ) : null}

          <div className="mt-8 flex flex-wrap gap-2">
            {site.tags.map((tag) => (
              <Link key={tag} href={`/tags/${tag}`} className="tag-pill">
                #{tag}
              </Link>
            ))}
          </div>

          <div className="mt-9 flex flex-wrap gap-3">
            <a
              href={site.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
              aria-label={`Visit ${site.name} at ${domain}`}
            >
              Visit {domain}
              <ArrowUpRightIcon className="h-4 w-4" />
            </a>
            <ShareButton title={site.name} />
          </div>

          <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-7 border-t border-line/70 pt-8 text-sm">
            <div>
              <dt className="font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
                Category
              </dt>
              <dd className="mt-1.5">
                <Link href={`/categories/${site.category}`} className="text-paper hover:text-lime">
                  {category?.name ?? site.category}
                </Link>
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
                Added
              </dt>
              <dd className="mt-1.5 text-paper">
                <time dateTime={site.addedAt}>{formatDate(site.addedAt)}</time>
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
                Website
              </dt>
              <dd className="mt-1.5">
                <a
                  href={site.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-paper hover:text-lime"
                >
                  {domain}
                </a>
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
                Preview
              </dt>
              <dd className="mt-1.5 text-paper">
                {sources.length > 0 ? "Curated preview" : "Not captured yet"}
              </dd>
            </div>
          </dl>
        </div>

        <div className="order-1 lg:order-2">
          <div className="lg:sticky lg:top-24">
            <div className="site-card" style={{ "--accent": site.accent } as CSSProperties}>
              <div className="relative aspect-4/3">
                <SitePreview
                  sources={sources}
                  name={site.name}
                  accent={site.accent}
                  alt={`${site.name} homepage preview`}
                  priority
                />
                <div className="browser-bar absolute inset-x-0 top-0 z-10" aria-hidden="true">
                  <span className="browser-dot" />
                  <span className="browser-dot" />
                  <span className="browser-dot" />
                  <span className="browser-url">{domain}</span>
                </div>
              </div>
            </div>
            <p className="mt-3 text-center text-xs text-muted">
              {sources.length > 0
                ? "A still preview of the site, shown for identification."
                : "A preview has not been captured for this site yet."}
            </p>
          </div>
        </div>
      </div>

      <section className="mt-16">
        <AdSlot label="Advertisement" />
      </section>

      {related.length > 0 ? (
        <section className="mt-24">
          <SectionHeading
            eyebrow="Keep going"
            title="You might also like these."
            action={{ href: "/sites", label: "Browse all sites" }}
          />
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item, index) => (
              <SiteCard
                key={item.slug}
                site={item}
                categoryLabel={getCategory(item.category)?.name ?? item.category}
                index={index}
              />
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}
