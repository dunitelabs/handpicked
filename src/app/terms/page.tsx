import type { Metadata } from "next";
import Link from "next/link";

import { JsonLd } from "@/components/json-ld";
import { LegalNav } from "@/components/legal-nav";
import { legalConfig, siteConfig } from "@/lib/config";
import { pageMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = pageMetadata({
  title: "Terms of use",
  description:
    "The terms for using Handpicked: acceptable use, intellectual property, third-party links, advertising, disclaimers, and limitation of liability.",
  path: "/terms",
});

export default function TermsPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `Terms of use — ${siteConfig.name}`,
    url: `${siteConfig.url}/terms`,
    description: "The terms governing use of Handpicked.",
    isPartOf: { "@type": "WebSite", name: siteConfig.name, url: siteConfig.url },
    dateModified: legalConfig.updated,
  };

  return (
    <div className="container-page py-16 sm:py-20">
      <JsonLd data={jsonLd} />

      <header className="max-w-3xl">
        <p className="eyebrow">Terms</p>
        <h1 className="display-title mt-6 text-5xl sm:text-6xl">
          Terms of <em className="italic-display text-lime">use</em>.
        </h1>
        <p className="mt-7 max-w-2xl text-lg leading-relaxed text-muted">
          Fairly standard, and shorter than most. Use the site as intended, respect the listed
          owners&apos; rights, and understand that listings are opinions offered without warranty.
        </p>
        <p className="mt-5 font-mono text-[11px] tracking-wide text-muted">
          Last updated {formatDate(legalConfig.updated)}
        </p>
      </header>

      <div className="mt-10">
        <LegalNav current="/terms" />
      </div>

      <div className="prose-page mt-14 max-w-3xl">
        <p>
          These terms govern your use of {siteConfig.name} (the &quot;site&quot;), operated by{" "}
          {legalConfig.operator} (&quot;we&quot;, &quot;us&quot;). By using the site you accept
          them. If you do not agree, please do not use the site.
        </p>

        <h2>1. What the site is</h2>
        <p>
          The site is a free directory of third-party websites, with original commentary and
          automatically generated screenshots. It is provided for information and discovery only.
          See the <Link href="/legal">Legal &amp; content policy</Link> for how we treat third-party
          content and how to request removal.
        </p>

        <h2>2. Acceptable use</h2>
        <ul>
          <li>Do not use the site to break the law or infringe anyone&apos;s rights.</li>
          <li>
            Do not scrape, crawl, or bulk-download the site in a way that harms its availability, or
            resell its content as your own directory.
          </li>
          <li>
            Do not attempt to disrupt, probe, or bypass the site&apos;s security, or to misrepresent
            an affiliation with it.
          </li>
          <li>
            You may link to any page. Reasonable, attributed quotation is welcome under the terms
            below.
          </li>
        </ul>

        <h2>3. Our content and open-source license</h2>
        <p>
          The site&apos;s source code is released under the MIT license. The editorial content — the
          original descriptions, curation, and site design — belongs to us. You may reuse short,
          attributed excerpts for commentary or review. Screenshots and third-party names remain the
          property of their owners, as described in the Legal &amp; content policy.
        </p>

        <h2>4. Third-party sites and links</h2>
        <p>
          Every listing links to a website we do not control. We are not responsible for its
          content, products, policies, or practices, and a listing is not an endorsement. Your use
          of a linked site is governed by that site&apos;s own terms and privacy policy.
        </p>

        <h2>5. Advertising</h2>
        <p>
          The site is supported by advertising served by third-party networks and labeled as such.
          We do not accept payment for listings, rankings, or coverage. Ad partners may set cookies
          only after you consent; see the <Link href="/privacy">Privacy &amp; Cookie Policy</Link>.
        </p>

        <h2>6. Contributions</h2>
        <p>
          If you submit a listing, edit, or other contribution through a pull request, our
          submission form, or by email, you confirm you have the right to do so, and you grant us a
          non-exclusive, worldwide, royalty-free license to use, edit, publish, and maintain it as
          part of the site and its open-source repository. We may accept, edit, or decline any
          contribution.
        </p>

        <h2>7. Disclaimer of warranties</h2>
        <p>
          The site and its content are provided &quot;as is&quot; and &quot;as available&quot;,
          without warranties of any kind, whether express or implied, including merchantability,
          fitness for a particular purpose, and non-infringement. We do not warrant that the site
          will be uninterrupted, error-free, or that any listing, screenshot, or link is accurate or
          current.
        </p>

        <h2>8. Limitation of liability</h2>
        <p>
          To the fullest extent permitted by law, we will not be liable for any indirect,
          incidental, special, consequential, or punitive damages, or for any loss of data, profits,
          or goodwill, arising from your use of the site or of any third-party site you reach
          through it. Because the site is provided free of charge, our total liability is limited to
          the amount you paid us, which is zero.
        </p>

        <h2>9. Indemnity</h2>
        <p>
          You agree to indemnify and hold us harmless from claims arising out of your misuse of the
          site or your breach of these terms.
        </p>

        <h2>10. Changes and termination</h2>
        <p>
          We may change, suspend, or discontinue any part of the site, and may update these terms at
          any time. The &quot;last updated&quot; date above reflects the current version. Continued
          use after a change means you accept it.
        </p>

        <h2>11. Governing law</h2>
        <p>
          These terms are governed by the laws of {legalConfig.jurisdiction}, without regard to
          conflict-of-law rules. Nothing here limits rights you may have that cannot be waived under
          your local consumer law.
        </p>

        <h2>12. Contact</h2>
        <p>
          Questions about these terms:{" "}
          <a href={`mailto:${legalConfig.contactEmail}`}>{legalConfig.contactEmail}</a>. See also
          the <Link href="/legal">Legal &amp; content policy</Link> and{" "}
          <Link href="/privacy">Privacy &amp; Cookie Policy</Link>.
        </p>
      </div>
    </div>
  );
}
