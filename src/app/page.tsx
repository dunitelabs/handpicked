import Link from "next/link";

import { AdSlot } from "@/components/ad-slot";
import { CategoryTile } from "@/components/category-tile";
import { Gallery } from "@/components/gallery";
import { ArrowRightIcon, ArrowUpRightIcon, DiceIcon } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { RelativeDate } from "@/components/relative-date";
import { SectionHeading } from "@/components/section-heading";
import { SurpriseButton } from "@/components/surprise-button";
import { siteConfig } from "@/lib/config";
import { pageMetadata } from "@/lib/seo";
import { getCategoryCounts, getLatestSiteDate, getSites, getStats, getTags } from "@/lib/sites";

export const metadata = pageMetadata({
  title: siteConfig.tagline,
  description: siteConfig.description,
  path: "/",
});

export default function HomePage() {
  const stats = getStats();
  const sites = getSites();
  const categoryCounts = getCategoryCounts();
  const popularTags = getTags().slice(0, 10);
  const latestDate = getLatestSiteDate();

  const categoryOptions = categoryCounts.map((category) => ({
    slug: category.slug,
    name: category.name,
    count: category.count,
    accent: category.accent,
  }));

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

  return (
    <>
      <JsonLd data={websiteJsonLd} />

      <section className="relative overflow-hidden">
        <div className="hero-glow pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="grid-lines pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="container-page relative pt-16 pb-14 sm:pt-24">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)] lg:items-start lg:gap-16">
            <div className="animate-rise">
              <p className="eyebrow">Curated by humans · Est. {siteConfig.launchYear}</p>
              <h1 className="display-title mt-6 text-[clamp(2.9rem,8.5vw,5.6rem)]">
                The web is <em className="italic-display text-lime">still</em> full of wonder.
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
                Handpicked is a hand-checked directory of remarkable websites — useful, beautiful,
                funny, or quietly brilliant. No accounts, no ads, no algorithm. Just a list, kept by
                people.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="#browse" className="btn-primary">
                  Explore {stats.sites} sites
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
                <SurpriseButton slugs={sites.map((site) => site.slug)} className="btn-ghost">
                  <DiceIcon className="h-4 w-4 text-lime" />
                  Surprise me
                </SurpriseButton>
              </div>

              <p className="mt-6 inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px] tracking-wide text-muted">
                <span className="inline-flex h-1.5 w-1.5 items-center rounded-full bg-lime" />
                <span>
                  Newest entry added <RelativeDate iso={latestDate} />
                </span>
                <span className="text-line">·</span>
                <span>{stats.sites} sites</span>
                <span className="text-line">·</span>
                <span>{stats.categories} categories</span>
              </p>

              <div className="mt-9">
                <p className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
                  Popular tags
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {popularTags.map((tag) => (
                    <Link key={tag.tag} href={`/tags/${tag.tag}`} className="tag-pill">
                      #{tag.tag}
                      <span className="ml-1 text-muted/60">{tag.count}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <div className="animate-fade lg:pt-2">
              <div className="flex items-end justify-between gap-4">
                <p className="eyebrow">Browse by category</p>
                <Link
                  href="/categories"
                  className="inline-flex items-center gap-1 text-xs font-medium text-muted transition-colors hover:text-paper"
                >
                  All categories
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                {categoryCounts.map((category) => (
                  <CategoryTile key={category.slug} category={category} count={category.count} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="browse" className="container-page mt-16 scroll-mt-24 sm:mt-20">
        <SectionHeading
          eyebrow="The collection"
          title="Browse every hand-picked site."
          description="Search, filter by category or genre, then switch between layouts. Each entry is one click from its own page."
        />
        <div className="mt-10">
          <Gallery sites={sites} categories={categoryOptions} />
        </div>
      </section>

      <section className="container-page mt-20">
        <AdSlot label="Advertisement" />
      </section>

      <section className="container-page mt-20">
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
