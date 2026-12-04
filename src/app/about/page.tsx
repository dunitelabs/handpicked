import type { Metadata } from "next";
import Link from "next/link";

import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { siteConfig } from "@/lib/config";
import { pageMetadata } from "@/lib/seo";
import { getStats } from "@/lib/sites";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description:
    "Why Handpicked exists, how sites get picked, and the principles behind the collection — independent, reader-first, and clear about how it is funded.",
  path: "/about",
});

const criteria = [
  {
    title: "It does something only the web can do.",
    body: "A playable portfolio, a data essay, a globe of live radio. The best sites are not brochures; they use the browser as a medium.",
  },
  {
    title: "It respects your attention.",
    body: "No pop-ups fighting for an email address. No autoplay video with sound. The experience is the point, not the conversion funnel.",
  },
  {
    title: "It has staying power.",
    body: "Trends fade. A site earns a place here when it is still worth visiting after the launch tweet has been forgotten.",
  },
];

const faqs = [
  {
    question: "Who curates the collection?",
    answer:
      "The community does, through pull requests — and anyone can suggest a site through our form. Maintainers review every addition against the criteria above before it goes live.",
  },
  {
    question: "How is the site funded?",
    answer:
      "By advertising. Ads are served by third-party networks, kept clearly separate from our writing, and never influence what gets listed or how it is described. No one can pay for a place in the collection.",
  },
  {
    question: "How do ads affect my privacy?",
    answer:
      "Nothing non-essential runs until you choose. Advertising and analytics only start after you opt in, and you can change or withdraw that choice at any time from the Cookie preferences link in the footer. See the Privacy & Cookie Policy for the details.",
  },
  {
    question: "How often is it updated?",
    answer:
      "Whenever a good site is submitted. The list is deliberately small, so additions are infrequent and considered rather than automatic.",
  },
  {
    question: "Can I submit my own site?",
    answer:
      "Yes, as long as it is genuinely useful, beautiful, or strange. Self-promotion is allowed; paid placement is not.",
  },
  {
    question: "Can a site be removed?",
    answer:
      "Always. If you own a listed site and want it removed or changed, open a removal request and we will handle it promptly, free of charge. See the Legal & content policy for how that works.",
  },
  {
    question: "Where do the preview images come from?",
    answer:
      "Previews are added by hand and checked in with each site, so they always show the site as it was curated. A site without one falls back to a typographic monogram. If a preview looks stale, open an issue and we can update it.",
  },
];

export default function AboutPage() {
  const stats = getStats();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: `About ${siteConfig.name}`,
    url: `${siteConfig.url}/about`,
    description: siteConfig.description,
    mainEntity: {
      "@type": "Organization",
      name: siteConfig.name,
      url: siteConfig.url,
      sameAs: [siteConfig.repo],
    },
  };

  return (
    <div className="container-page py-16 sm:py-20">
      <JsonLd data={jsonLd} />

      <header className="max-w-3xl">
        <p className="eyebrow">About</p>
        <h1 className="display-title mt-6 text-5xl sm:text-7xl">
          A small antidote to the <em className="italic-display text-accent">algorithmic</em> feed.
        </h1>
        <p className="mt-7 max-w-2xl text-lg leading-relaxed text-muted">
          The web is enormous, and most of it is designed to keep you scrolling. Handpicked is the
          opposite: a short, opinionated list of places that reward a click.
        </p>
      </header>

      <div className="mt-16 grid gap-12 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="prose-page max-w-2xl">
          <h2>Why this exists</h2>
          <p>
            Search engines optimize for the question you typed. Social feeds optimize for the
            reaction you give. Neither is very good at answering a simpler question: where is
            something <strong>interesting</strong>?
          </p>
          <p>
            This collection is an attempt to answer that. Each entry is a site that made us stop,
            look closer, and send the link to someone else. There are no rankings, no sponsored
            placements, and no infinite scroll. Just {stats.sites} places worth your time, with a
            preview image and a sentence explaining why.
          </p>

          <h2>What gets included</h2>
          <p>
            The bar is intentionally subjective. Three questions decide whether a site makes the
            cut:
          </p>
        </div>

        <div className="space-y-4">
          {criteria.map((item, index) => (
            <div key={item.title} className="rounded-2xl border border-line bg-surface/50 p-5">
              <span className="font-mono text-[11px] text-accent">0{index + 1}</span>
              <h3 className="mt-2 text-base font-semibold text-paper">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{item.body}</p>
            </div>
          ))}
        </div>
      </div>

      <section className="mt-20 grid gap-6 sm:grid-cols-3">
        {[
          { value: stats.sites, label: "Sites", hint: "and counting" },
          { value: stats.categories, label: "Categories", hint: "no misc folder" },
          { value: "Free", label: "To read", hint: "ads keep it that way" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-line bg-surface/40 p-6">
            <p className="stat-number text-paper">{stat.value}</p>
            <p className="mt-3 text-sm font-medium text-paper">{stat.label}</p>
            <p className="mt-1 text-xs text-muted">{stat.hint}</p>
          </div>
        ))}
      </section>

      <section className="mt-20 max-w-2xl">
        <h2 className="display-title text-4xl">The technology, briefly.</h2>
        <div className="prose-page mt-6">
          <p>
            The site is built with Next.js and React, rendered statically, and deployed as plain
            HTML wherever it is hosted. Content lives in small JSON files under{" "}
            <code>content/sites/</code>, one per site, so two contributors can add different sites
            without ever touching the same lines.
          </p>
          <p>
            Every page ships with canonical URLs, Open Graph images generated at build time,
            structured data, a sitemap, and an RSS feed. Advertising and analytics are opt-in: a
            small consent banner gates them, and nothing non-essential loads until you choose.
          </p>
          <p>
            Previews are added by hand: drop an image named after the site in{" "}
            <code>public/previews/</code> and it is matched automatically. A site with no image
            shows a typographic monogram instead of a broken frame, and any site can point at a
            different file or URL with a <code>preview</code> field.
          </p>
        </div>
      </section>

      <section className="mt-20 border-t border-line/80 pt-12">
        <h2 className="display-title text-4xl">Questions, answered.</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {faqs.map((faq) => (
            <div key={faq.question} className="rounded-2xl border border-line bg-surface/40 p-6">
              <h3 className="text-base font-semibold text-paper">{faq.question}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-20 flex flex-col gap-6 rounded-[2rem] border border-line bg-surface/50 p-8 sm:flex-row sm:items-center sm:justify-between sm:p-10">
        <div>
          <h2 className="display-title text-3xl sm:text-4xl">Know a site that belongs here?</h2>
          <p className="mt-3 text-sm text-muted">
            The collection is one pull request away from better — or send it through our form.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/contribute" className="btn-primary">
            How to contribute
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
          <a href={siteConfig.repo} target="_blank" rel="noopener noreferrer" className="btn-ghost">
            View source
            <ArrowUpRightIcon className="h-3.5 w-3.5" />
          </a>
        </div>
      </section>
    </div>
  );
}
