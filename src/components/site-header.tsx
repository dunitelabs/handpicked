import Link from "next/link";

import { HeaderSearch } from "@/components/header-search";
import { GitHubIcon, SearchIcon } from "@/components/icons";
import { Logo } from "@/components/logo";
import { navLinks, siteConfig } from "@/lib/config";
import { getStats } from "@/lib/sites";

function ArrowIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className}>
      <path
        d="M3 8h9M8.5 3.5 13 8l-4.5 4.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SiteHeader() {
  const stats = getStats();

  return (
    <header className="site-header">
      <div className="container-page flex h-16 items-center gap-4">
        <Logo className="shrink-0" />

        <div className="mx-auto hidden w-full max-w-md md:block">
          <HeaderSearch count={stats.sites} />
        </div>

        <nav aria-label="Primary" className="ml-auto hidden items-center gap-1 lg:flex">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href} className="nav-link">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-2">
          <Link href="/sites" className="icon-button md:hidden" aria-label="Search sites">
            <SearchIcon className="h-4 w-4" />
          </Link>

          <a
            href={siteConfig.repo}
            target="_blank"
            rel="noopener noreferrer"
            className="icon-button hidden sm:inline-flex"
            aria-label="View the source on GitHub"
          >
            <GitHubIcon className="h-4 w-4" />
          </a>

          <Link href="/submit" className="btn-primary hidden sm:inline-flex">
            Submit a site
            <ArrowIcon className="h-3.5 w-3.5" />
          </Link>

          <details className="relative lg:hidden">
            <summary className="menu-button" aria-label="Open menu">
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-4 w-4">
                <path
                  d="M3 6h14M3 10h14M3 14h14"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </summary>
            <div className="mobile-menu">
              <form action="/sites" method="get" role="search" className="relative mb-2">
                <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  type="search"
                  name="q"
                  placeholder="Search sites…"
                  aria-label="Search sites"
                  className="h-10 w-full rounded-xl border border-line bg-ink/70 pr-3 pl-9 text-sm text-paper placeholder:text-muted/70 focus:border-lime/60 focus:outline-none"
                />
              </form>
              <nav aria-label="Mobile" className="flex flex-col">
                {navLinks.map((link) => (
                  <Link key={link.href} href={link.href}>
                    {link.label}
                    <ArrowIcon className="h-3.5 w-3.5 text-muted" />
                  </Link>
                ))}
                <div className="my-2 h-px bg-line" />
                <Link href="/contribute">
                  Contribute
                  <ArrowIcon className="h-3.5 w-3.5 text-muted" />
                </Link>
                <Link href="/submit">
                  Submit a site
                  <ArrowIcon className="h-3.5 w-3.5 text-lime" />
                </Link>
                <a href={siteConfig.repo} target="_blank" rel="noopener noreferrer">
                  GitHub
                  <span className="text-[10px] tracking-widest text-muted uppercase">Source</span>
                </a>
              </nav>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
