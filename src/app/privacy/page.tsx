import type { Metadata } from "next";
import Link from "next/link";

import { CookiePreferencesButton } from "@/components/cookie-preferences-button";
import { JsonLd } from "@/components/json-ld";
import { LegalNav } from "@/components/legal-nav";
import { legalConfig, siteConfig } from "@/lib/config";
import { pageMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = pageMetadata({
  title: "Privacy & Cookie Policy",
  description:
    "What data Handpicked collects, the cookies and advertising partners it uses, your rights under GDPR and CCPA, and how to control your choices.",
  path: "/privacy",
});

const cookieRows = [
  {
    category: "Strictly necessary",
    purpose: "Remembering your cookie choice and keeping the site secure.",
    examples: "First-party; the consent record itself.",
    choice: "Always on",
  },
  {
    category: "Analytics",
    purpose: "Aggregate, anonymous counts of which pages and sites are popular.",
    examples: "Anonymized page views. No cross-site tracking.",
    choice: "Opt-in",
  },
  {
    category: "Advertising",
    purpose:
      "Showing ads that keep the directory free, and limiting how often you see the same one.",
    examples: "Ad partner cookies and similar identifiers, where permitted.",
    choice: "Opt-in",
  },
];

export default function PrivacyPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `Privacy & Cookie Policy — ${siteConfig.name}`,
    url: `${siteConfig.url}/privacy`,
    description:
      "How Handpicked collects, uses, and protects personal data, including cookies and advertising partners.",
    isPartOf: { "@type": "WebSite", name: siteConfig.name, url: siteConfig.url },
    dateModified: legalConfig.updated,
  };

  return (
    <div className="container-page py-16 sm:py-20">
      <JsonLd data={jsonLd} />

      <header className="max-w-3xl">
        <p className="eyebrow">Privacy</p>
        <h1 className="display-title mt-6 text-5xl sm:text-6xl">
          Privacy &amp; <em className="italic-display text-accent">cookies</em>.
        </h1>
        <p className="mt-7 max-w-2xl text-lg leading-relaxed text-muted">
          The short version: we collect as little as possible, nothing non-essential runs before you
          agree, and you can change your mind at any time.
        </p>
        <p className="mt-5 font-mono text-[11px] tracking-wide text-muted">
          Last updated {formatDate(legalConfig.updated)}
        </p>
        <div className="mt-8">
          <CookiePreferencesButton className="btn-ghost" />
        </div>
      </header>

      <div className="mt-10">
        <LegalNav current="/privacy" />
      </div>

      <div className="prose-page mt-14 max-w-3xl">
        <p>
          This policy explains how {legalConfig.operator} (&quot;we&quot;, &quot;us&quot;) handles
          personal data when you use {siteConfig.name} at <strong>{siteConfig.url}</strong>. We are
          the data controller for that processing. Questions or requests? Email{" "}
          <a href={`mailto:${legalConfig.privacyEmail}`}>{legalConfig.privacyEmail}</a>.
        </p>

        <h2>What we collect</h2>
        <ul>
          <li>
            <strong>Server logs.</strong> Like most websites, our host records the request data
            needed to serve and secure pages — for example your IP address, browser type, the page
            requested, and the time of the request.
          </li>
          <li>
            <strong>Your consent choice.</strong> The categories you accept are stored in your
            browser&apos;s local storage under the key <code>handpicked.consent</code>, so we can
            respect that choice on your next visit. This is strictly necessary and is not shared.
          </li>
          <li>
            <strong>Advertising and analytics data.</strong> Only after you opt in, our ad and
            analytics partners may set cookies or similar identifiers and process data such as a
            pseudonymous identifier, approximate location derived from IP, and the pages you view.
          </li>
          <li>
            <strong>Sites you submit.</strong> If you suggest a site through our submission form, we
            receive the details you enter — the site fields, and any name or email address you
            choose to add. We use these only to review and, if needed, credit your suggestion.
          </li>
          <li>
            <strong>Messages you send us.</strong> If you email us or open a GitHub issue, we
            receive whatever you choose to include.
          </li>
        </ul>
        <p>
          We do not ask for an account, and we do not knowingly collect sensitive categories of
          personal data.
        </p>

        <h2>Cookies and similar technologies</h2>
        <p>
          Cookies are small files stored by your browser. We group what this site uses into three
          categories; you can manage the non-essential ones below.
        </p>
      </div>

      <div className="mt-6 max-w-3xl overflow-hidden rounded-2xl border border-line">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="bg-surface/70">
              <th className="px-5 py-3 font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
                Category
              </th>
              <th className="px-5 py-3 font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
                Why
              </th>
              <th className="hidden px-5 py-3 font-mono text-[10px] tracking-[0.16em] text-muted uppercase sm:table-cell">
                Examples
              </th>
              <th className="px-5 py-3 font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
                Your choice
              </th>
            </tr>
          </thead>
          <tbody>
            {cookieRows.map((row) => (
              <tr key={row.category} className="border-t border-line/70 align-top">
                <td className="px-5 py-4 font-medium text-paper">{row.category}</td>
                <td className="px-5 py-4 text-muted">{row.purpose}</td>
                <td className="hidden px-5 py-4 text-muted sm:table-cell">{row.examples}</td>
                <td className="px-5 py-4">
                  <span
                    className={
                      row.choice === "Always on"
                        ? "font-mono text-[11px] text-muted"
                        : "font-mono text-[11px] text-accent"
                    }
                  >
                    {row.choice}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="prose-page mt-12 max-w-3xl">
        <h2>Advertising partners</h2>
        <p>
          Ads are served through third-party networks. The main partner is{" "}
          <a
            href="https://policies.google.com/technologies/ads"
            target="_blank"
            rel="noopener noreferrer"
          >
            Google
          </a>{" "}
          (AdSense). Google and its partners may use cookies — including the DoubleClick cookie — to
          serve ads based on your prior visits to this or other websites, to measure ad performance,
          and to prevent fraud. These cookies are only set after you consent to advertising.
        </p>
        <p>You can opt out of personalized advertising through any of these:</p>
        <ul>
          <li>
            <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">
              Google Ads Settings
            </a>
          </li>
          <li>
            <a href="https://optout.aboutads.info" target="_blank" rel="noopener noreferrer">
              optout.aboutads.info
            </a>{" "}
            (US)
          </li>
          <li>
            <a href="https://www.youronlinechoices.eu" target="_blank" rel="noopener noreferrer">
              youronlinechoices.eu
            </a>{" "}
            (EU/UK)
          </li>
          <li>
            Using the <strong>Cookie preferences</strong> control on this page to reject or withdraw
            advertising consent.
          </li>
        </ul>

        <h2>Why we process data, and our legal bases</h2>
        <p>
          Under the EU/UK GDPR we rely on the following bases: <strong>consent</strong> for
          analytics and advertising cookies; <strong>legitimate interests</strong> for keeping the
          site secure, preventing abuse, and serving the essential parts of the site; and{" "}
          <strong>legal obligation</strong> where we must retain records. Where consent is the
          basis, you can withdraw it at any time without affecting your ability to read the site.
        </p>

        <h2>Sharing and international transfers</h2>
        <p>
          We do not sell personal data. We share it only with service providers who help us run the
          site — hosting, and ad/analytics partners when you consent — and where required by law.
          Some of these providers are based in the United States; transfers are covered by
          appropriate safeguards such as standard contractual clauses.
        </p>

        <h2>How long we keep data</h2>
        <p>
          Server logs are kept only as long as needed for security and troubleshooting. Your consent
          choice stays in your browser until you clear it or change it. Messages you send are kept
          for as long as needed to respond and to keep a record of rights requests.
        </p>

        <h2>Your rights</h2>
        <p>
          Depending on where you live, you may have the right to access, correct, delete, restrict,
          or port your data; to object to certain processing; to withdraw consent; and to lodge a
          complaint with your local supervisory authority. California residents under the CCPA/CPRA
          have the right to know, delete, correct, and to opt out of the &quot;sale&quot; or
          &quot;sharing&quot; of personal information — we do not sell personal information, and you
          can stop advertising-related sharing by rejecting advertising cookies.
        </p>
        <p>
          We honor <strong>Global Privacy Control</strong> signals where required. To exercise any
          right, email <a href={`mailto:${legalConfig.privacyEmail}`}>{legalConfig.privacyEmail}</a>
          ; we will respond within the timeframe the law requires.
        </p>

        <h2>Children</h2>
        <p>
          This site is intended for people aged {legalConfig.minimumAge} and older. We do not
          knowingly collect personal data from children under that age. If you believe a child has
          provided us data, contact us and we will delete it.
        </p>

        <h2>Security</h2>
        <p>
          We use HTTPS, sensible security headers, and a minimal attack surface — there is no user
          account system to breach. No method of transmission or storage is perfectly secure, so we
          cannot guarantee absolute security.
        </p>

        <h2>Changes to this policy</h2>
        <p>
          We may update this policy as the site or the law changes. The &quot;last updated&quot;
          date above always reflects the current version, and material changes will be noted on the
          site.
        </p>

        <h2>Contact</h2>
        <p>
          Privacy questions and requests:{" "}
          <a href={`mailto:${legalConfig.privacyEmail}`}>{legalConfig.privacyEmail}</a>. General
          enquiries: <a href={`mailto:${legalConfig.contactEmail}`}>{legalConfig.contactEmail}</a>.
          See also the <Link href="/legal">Legal &amp; content policy</Link> and{" "}
          <Link href="/terms">Terms of use</Link>.
        </p>
      </div>
    </div>
  );
}
