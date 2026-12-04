import Link from "next/link";

import { AdSlot } from "@/components/ad-slot";
import { CategoryCard } from "@/components/category-card";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { SectionHeading } from "@/components/section-heading";
import { SiteCard } from "@/components/site-card";
import { siteConfig } from "@/lib/config";
import { pageMetadata } from "@/lib/seo";
import {
  getCategoryCounts,
  getCategories,
  getFeaturedSites,
  getSites,
  getStats,
} from "@/lib/sites";

export const metadata = pageMetadata({
  title: siteConfig.tagline,
  description: siteConfig.description,
  path: "/",
});

export default function HomePage() {
  const stats = getStats();
  const featured = getFeaturedSites();
  const categories = getCategories();
  const categoryCounts = getCategoryCounts();
  const latest = getSites().slice(0, 6);
  const categoryNames = new Map(categories.map((category) => [category.slug, category.name]));

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.name,
    url: siteConfig.url,
    description: siteConfig.description,
    inLanguage: "en",
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      url: siteConfig.url,
    },
  };

  const featuredJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Featured sites",
    itemListElement: featured.map((site, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: site.name,
      url: `${siteConfig.url}/sites/${site.slug}`,
    })),
  };

  return (
    <>
      <JsonLd data={websiteJsonLd} />
      <JsonLd data={featuredJsonLd} />

      <section className="relative overflow-hidden">
        <div className="hero-glow pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="grid-lines pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="container-page relative pt-20 pb-16 sm:pt-28">
          <div className="animate-rise max-w-4xl">
            <p className="eyebrow">Curated by the community · Est. {siteConfig.launchYear}</p>
            <h1 className="display-title mt-7 text-[clamp(2.9rem,9vw,6.4rem)]">
              The web is <em className="italic-display text-lime">still</em> full of wonder.
            </h1>
            <p className="mt-7 max-w-2xl text-lg leading-relaxed text-muted">
              Handpicked is a curated directory of sites worth your attention. Every entry gets a
              live screenshot, a short description, and a place in the open-source collection.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href="/sites" className="btn-primary">
                Explore {stats.sites} sites
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link href="/submit" className="btn-ghost">
                Submit a site
                <ArrowUpRightIcon className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <dl className="mt-16 grid max-w-2xl grid-cols-3 gap-6 border-t border-line/70 pt-8">
            {[
              { label: "Hand-picked sites", value: stats.sites },
              { label: "Categories", value: stats.categories },
              { label: "Tags", value: stats.tags },
            ].map((item) => (
              <div key={item.label}>
                <dt className="font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
                  {item.label}
                </dt>
                <dd className="stat-number mt-2 text-paper">{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="container-page mt-12 scroll-mt-24">
        <SectionHeading
          eyebrow="Start here"
          title={
            <>
              Four sites to <em className="italic-display text-lime">lose yourself</em> in.
            </>
          }
          action={{ href: "/sites", label: "See every site" }}
        />
        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          {featured.map((site, index) => (
            <SiteCard
              key={site.slug}
              site={site}
              categoryLabel={categoryNames.get(site.category) ?? site.category}
              index={index}
              priority={index < 2}
            />
          ))}
        </div>
      </section>

      <section id="categories" className="container-page mt-24 scroll-mt-24">
        <SectionHeading
          eyebrow="Browse"
          title="Find your corner of the web."
          description="Every site is filed under one category and a handful of tags, so you can wander with intent."
          action={{ href: "/categories", label: "All categories" }}
        />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categoryCounts.map((category) => (
            <CategoryCard key={category.slug} category={category} count={category.count} />
          ))}
        </div>
      </section>

      <section className="container-page mt-24">
        <AdSlot label="Advertisement" />
      </section>

      <section className="container-page mt-24">
        <SectionHeading
          eyebrow="Fresh finds"
          title="Latest additions."
          action={{ href: "/sites", label: "Browse all" }}
        />{" "}
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {latest.map((site, index) => (
            <SiteCard
              key={site.slug}
              site={site}
              categoryLabel={categoryNames.get(site.category) ?? site.category}
              index={index}
            />
          ))}
        </div>
      </section>

      <section className="container-page mt-24">
        <div className="relative overflow-hidden rounded-[2rem] border border-line bg-surface/50 p-8 sm:p-12">
          <div
            className="grid-lines pointer-events-none absolute inset-0 opacity-60"
            aria-hidden="true"
          />
          <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <p className="eyebrow">Open source</p>
              <h2 className="display-title mt-4 text-4xl sm:text-5xl">Add the next great site.</h2>
              <p className="mt-4 leading-relaxed text-muted">
                The collection grows by pull request — or through our submission form if you would
                rather not use GitHub. If a site made you stop scrolling, it belongs here.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/submit" className="btn-primary">
                Submit a site
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <a
                href={siteConfig.repo}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost"
              >
                Star on GitHub
                <ArrowUpRightIcon className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
