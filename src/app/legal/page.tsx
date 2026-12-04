import type { Metadata } from "next";
import Link from "next/link";

import { ArrowUpRightIcon } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { LegalNav } from "@/components/legal-nav";
import { legalConfig, removalChannel, siteConfig } from "@/lib/config";
import { pageMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = pageMetadata({
  title: "Legal & content policy",
  description:
    "How Handpicked handles screenshots, third-party names, advertising, and removal requests — plus the policies that keep the directory fair and transparent.",
  path: "/legal",
});

const sections = [
  {
    id: "about",
    title: "About this site",
    body: [
      `${siteConfig.name} is a free, non-exclusive directory of websites we think are worth a look. It is operated by ${legalConfig.operator}. The collection is open source: the code and every listing live in a public repository, and anyone can propose a change through a pull request — or suggest a site through our submission form.`,
      "By using the site you agree to these terms of use and to the Privacy & Cookie Policy linked above.",
    ],
  },
  {
    id: "content",
    title: "Content, screenshots & copyright",
    body: [
      "Every listing has an original description written for this directory. We do not reproduce a site's own marketing copy, logos, or long-form content.",
      "Screenshots are generated automatically by third-party screenshot services when a page is viewed. A screenshot is a reduced, low-resolution preview that identifies and links back to the site it depicts. It is used here for the purpose of commentary, identification, and navigation only.",
      "Website names, titles, and screenshots remain the property of their respective owners. They are used in a referential way to describe the site and are not licensed, sold, or sublicensed by us.",
    ],
  },
  {
    id: "affiliation",
    title: "No affiliation or endorsement",
    body: [
      "Being listed here does not mean that a site endorses this directory, or that we are affiliated with, sponsored by, or acting on behalf of that site.",
      "Likewise, our inclusion of a site is an opinion about the site's craft or ideas. It is not a claim about its owner, its accuracy, or its suitability for any particular purpose.",
    ],
  },
  {
    id: "accuracy",
    title: "Accuracy and availability",
    body: [
      'Listings and screenshots are provided "as is", without warranty of any kind. Third-party sites change, move, or disappear, and a preview can lag behind the live page or be captured incorrectly.',
      "We are not responsible for the content, policies, or practices of any site we link to. When you follow an outbound link, that site's own terms and privacy policy apply.",
    ],
  },
  {
    id: "removal",
    title: "Removal & takedown requests",
    body: [
      "If you own a site listed here and would like it removed, renamed, re-described, or re-screenshotted, open a removal request and we will act on it promptly. You do not need to give a reason, and there is no charge.",
      "We honor good-faith requests to remove content that infringes copyright or other rights. Because this is a small, non-commercial directory, most issues can be resolved with a quick edit — but removal is always available.",
    ],
  },
  {
    id: "advertising",
    title: "Advertising",
    body: [
      "This site is free to use and is supported by advertising. Ads are served by third-party networks and are clearly labeled as advertisements; they appear separately from our own writing and recommendations.",
      "We do not accept payment to place, rank, or write about a site. An ad on this page is not an endorsement, and no site earns a listing by buying one.",
      "Ad partners may use cookies or similar technology to serve and measure ads. That only happens after you consent, and you can change or withdraw your choice at any time using the Cookie preferences control in the footer.",
    ],
  },
];

export default function LegalPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `Legal & content policy — ${siteConfig.name}`,
    url: `${siteConfig.url}/legal`,
    description:
      "Content policy, copyright and attribution, advertising disclosure, and takedown process for Handpicked.",
    isPartOf: { "@type": "WebSite", name: siteConfig.name, url: siteConfig.url },
    dateModified: legalConfig.updated,
  };

  return (
    <div className="container-page py-16 sm:py-20">
      <JsonLd data={jsonLd} />

      <header className="max-w-3xl">
        <p className="eyebrow">Legal</p>
        <h1 className="display-title mt-6 text-5xl sm:text-6xl">
          The rules, in <em className="italic-display text-lime">plain words</em>.
        </h1>
        <p className="mt-7 max-w-2xl text-lg leading-relaxed text-muted">
          What this site is, how it treats other people&apos;s work, and how to have a listing
          changed or removed. Short on legalese, long on being fair.
        </p>
        <p className="mt-5 font-mono text-[11px] tracking-wide text-muted">
          Last updated {formatDate(legalConfig.updated)}
        </p>
      </header>

      <div className="mt-10">
        <LegalNav current="/legal" />
      </div>

      <div className="mt-14 grid gap-12 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:items-start">
        <div className="prose-page max-w-2xl">
          {sections.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-24">
              <h2>{section.title}</h2>
              {section.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {section.id === "removal" ? (
                <p>
                  <a
                    href={removalChannel}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-ghost mt-2"
                  >
                    Open a removal request
                    <ArrowUpRightIcon className="h-3.5 w-3.5" />
                  </a>
                </p>
              ) : null}
            </section>
          ))}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <div className="rounded-2xl border border-line bg-surface/50 p-6">
            <h2 className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
              At a glance
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-muted">
              <li>Original descriptions — never scraped copy.</li>
              <li>No logos or long excerpts from listed sites.</li>
              <li>Ads are labeled and consent-gated.</li>
              <li>No payment for listings or rankings.</li>
              <li>Removal requests are honored, free of charge.</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-line bg-surface/50 p-6">
            <h2 className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
              The policies
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5">
              <li>
                <Link href="/privacy" className="footer-link">
                  Privacy &amp; Cookie Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="footer-link">
                  Terms of use
                </Link>
              </li>
              <li>
                <a
                  href={`${siteConfig.repo}/blob/main/LICENSE`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-link"
                >
                  MIT license (code)
                </a>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-line bg-surface/50 p-6">
            <h2 className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
              Contact
            </h2>
            <p className="mt-4 text-sm text-muted">Rights, privacy, and general questions:</p>
            <p className="mt-2 flex flex-col gap-1.5 text-sm">
              <a href={`mailto:${legalConfig.contactEmail}`} className="footer-link break-all">
                {legalConfig.contactEmail}
              </a>
              <a href={`mailto:${legalConfig.privacyEmail}`} className="footer-link break-all">
                {legalConfig.privacyEmail}
              </a>
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
