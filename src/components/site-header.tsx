import Link from "next/link";

import { Logo } from "@/components/logo";
import { navLinks, siteConfig } from "@/lib/config";

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 .5A11.5 11.5 0 0 0 .5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.55v-2.15c-3.2.7-3.88-1.36-3.88-1.36-.53-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.24 2.76.12 3.05.74.81 1.19 1.84 1.19 3.1 0 4.43-2.7 5.4-5.26 5.69.41.36.78 1.06.78 2.14v3.18c0 .3.21.66.8.55A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  );
}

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
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo />

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href} className="nav-link">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={siteConfig.repo}
            target="_blank"
            rel="noopener noreferrer"
            className="icon-button hidden sm:inline-flex"
            aria-label="View the source on GitHub"
          >
            <GitHubIcon className="h-4 w-4" />
          </a>

          <Link href="/contribute" className="btn-primary hidden sm:inline-flex">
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
                <div className="my-2 h-px bg-line" />
                <Link href="/contribute">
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
