import Link from "next/link";

import { GitHubIcon } from "@/components/icons";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme";
import { navLinks, siteConfig } from "@/lib/config";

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
  return (
    <header className="site-header">
      <div className="container-page flex h-14 items-center gap-3">
        <Logo className="shrink-0" />

        <nav aria-label="Primary" className="ml-4 hidden items-center gap-0.5 md:flex">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href} className="nav-link">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />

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

          <details className="relative md:hidden">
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
              <nav aria-label="Mobile" className="flex flex-col">
                {navLinks.map((link) => (
                  <Link key={link.href} href={link.href}>
                    {link.label}
                    <ArrowIcon className="h-3.5 w-3.5 text-muted" />
                  </Link>
                ))}
                <div className="my-1.5 h-px bg-line" />
                <Link href="/contribute">
                  Contribute
                  <ArrowIcon className="h-3.5 w-3.5 text-muted" />
                </Link>
                <Link href="/submit">
                  Submit a site
                  <ArrowIcon className="h-3.5 w-3.5 text-accent" />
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
