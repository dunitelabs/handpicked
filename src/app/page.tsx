import Link from "next/link";

import { AdSlot } from "@/components/ad-slot";
import { Gallery } from "@/components/gallery";
import { ArrowUpRightIcon, DiceIcon } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { SurpriseButton } from "@/components/surprise-button";
import { siteConfig } from "@/lib/config";
import { pageMetadata } from "@/lib/seo";
import { getCategoryCounts, getSites, getStats } from "@/lib/sites";

export const metadata = pageMetadata({
  title: siteConfig.tagline,
  description: siteConfig.description,
  path: "/",
});

export default function HomePage() {
  const stats = getStats();
  const sites = getSites();

  const categoryOptions = getCategoryCounts().map((category) => ({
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

      {/* Masthead */}
      <section className="container-page pt-8 pb-6 sm:pt-10">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div className="animate-rise max-w-2xl">
            <p className="eyebrow">Open source · curated by hand · never algorithmic</p>
            <h1 className="display-title mt-3 text-[clamp(1.75rem,4vw,2.75rem)]">
              The handpicked index.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
              A fast, flat shelf of {stats.sites} sites worth your next tab. Filter it, search with{" "}
              <kbd className="kbd">/</kbd>, and open whatever catches your eye.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <SurpriseButton slugs={sites.map((site) => site.slug)} className="btn-ghost">
              <DiceIcon className="h-4 w-4 text-accent" />
              Surprise me
            </SurpriseButton>
            <Link href="/submit" className="btn-primary">
              Submit a site
            </Link>
          </div>
        </div>
      </section>

      {/* Index */}
      <section id="browse" className="container-page scroll-mt-20 pb-4">
        <Gallery sites={sites} categories={categoryOptions} />
      </section>

      <section className="container-page py-14">
        <AdSlot label="Advertisement" />
      </section>

      {/* Contribute */}
      <section className="container-page pb-16">
        <div className="grid grid-cols-1 gap-6 rounded-lg border border-line bg-surface p-6 sm:p-8 lg:grid-cols-[1.6fr_1fr] lg:items-center">
          <div className="max-w-xl">
            <p className="eyebrow">Open source</p>
            <h2 className="display-title mt-3 text-2xl sm:text-3xl">Add the next great site.</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              The index grows by pull request — or through the submission form if you would rather
              not touch GitHub. If a site made you stop scrolling, it belongs here.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 lg:justify-end">
            <Link href="/submit" className="btn-primary">
              Submit a site
            </Link>
            <a
              href={siteConfig.repo}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost"
            >
              GitHub
              <ArrowUpRightIcon className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
