import Link from "next/link";

import { CookiePreferencesButton } from "@/components/cookie-preferences-button";
import { Logo } from "@/components/logo";
import { legalConfig, removalChannel, siteConfig } from "@/lib/config";
import { getStats } from "@/lib/sites";

const exploreLinks = [
  { href: "/sites", label: "All sites" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About" },
  { href: "/submit", label: "Submit a site" },
];

const projectLinks = [
  { href: "/feed.xml", label: "RSS feed", external: false },
  { href: "/sitemap.xml", label: "Sitemap", external: false },
  { href: `mailto:${legalConfig.contactEmail}`, label: "Contact", external: true },
];

const legalLinks = [
  { href: "/legal", label: "Legal & content" },
  { href: "/privacy", label: "Privacy & cookies" },
  { href: "/terms", label: "Terms of use" },
  { href: removalChannel, label: "Remove a listing", external: true },
];

export function SiteFooter() {
  const stats = getStats();

  return (
    <footer className="mt-24 border-t border-line/80">
      <div className="container-page py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_repeat(4,1fr)]">
          <div className="max-w-xs sm:col-span-2 lg:col-span-1">
            <Logo />
            <p className="mt-4 text-sm leading-relaxed text-muted">
              A hand-picked gallery of the internet&apos;s best sites. Live screenshots, short
              descriptions, and a careful eye on what gets added next.
            </p>
            <p className="mt-6 font-mono text-[11px] tracking-wider text-muted">
              {stats.sites} sites · {stats.categories} categories
            </p>
          </div>

          <div>
            <h2 className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
              Explore
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5">
              {exploreLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="footer-link">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
              Project
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5">
              {projectLinks.map((link) =>
                link.external ? (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="footer-link"
                    >
                      {link.label}
                    </a>
                  </li>
                ) : (
                  <li key={link.href}>
                    <Link href={link.href} className="footer-link">
                      {link.label}
                    </Link>
                  </li>
                ),
              )}
            </ul>
          </div>

          <div>
            <h2 className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">Legal</h2>
            <ul className="mt-4 flex flex-col gap-2.5">
              {legalLinks.map((link) =>
                link.external ? (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="footer-link"
                    >
                      {link.label}
                    </a>
                  </li>
                ) : (
                  <li key={link.href}>
                    <Link href={link.href} className="footer-link">
                      {link.label}
                    </Link>
                  </li>
                ),
              )}
            </ul>
          </div>

          <div className="sm:col-span-2 lg:col-span-1">
            <h2 className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
              The small print
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm text-muted">
              <li>Independent — not affiliated with listed sites.</li>
              <li>Screenshots belong to their owners.</li>
              <li>Ads are labeled and consent-gated.</li>
            </ul>
            <div className="mt-5 flex flex-col gap-3">
              <CookiePreferencesButton className="footer-link text-left" />
              <Link
                href="/submit"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-lime hover:text-lime-soft"
              >
                Suggest a site
                <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-line/80 pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {siteConfig.launchYear} {siteConfig.name}. Independent, hand-curated, no paid
            placements.
          </p>
          <p className="font-mono text-[11px] tracking-wide">
            Built with Next.js · Content in JSON ·{" "}
            <span className="text-paper">Last updated {siteConfig.updatedAt}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
