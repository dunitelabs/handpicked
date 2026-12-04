import Link from "next/link";
import type { CSSProperties } from "react";

import { ArrowUpRightIcon, StarIcon } from "@/components/icons";
import { RelativeDate } from "@/components/relative-date";
import { SitePreview } from "@/components/site-preview";
import type { Site } from "@/lib/schema";
import { cn, getDomain, getPreviewSources } from "@/lib/utils";

export type SiteCardView = "grid" | "list" | "compact";

type SiteCardProps = {
  site: Site;
  categoryLabel: string;
  categoryAccent?: string;
  index?: number;
  priority?: boolean;
  view?: SiteCardView;
  className?: string;
};

function Monogram({ site, className }: { site: Site; className?: string }) {
  return (
    <span
      className={cn(
        "grid place-items-center rounded-[5px] text-sm font-semibold text-paper",
        className,
      )}
      style={{ background: `color-mix(in srgb, ${site.accent} 22%, transparent)` }}
      aria-hidden="true"
    >
      {site.name.trim().charAt(0).toUpperCase()}
    </span>
  );
}

function TagRow({
  site,
  categoryLabel,
  accent,
  className,
}: {
  site: Site;
  categoryLabel: string;
  accent: string;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      <span className="card-tag" style={{ "--accent": accent } as CSSProperties}>
        <span
          className="h-1.5 w-1.5 rounded-full"
          style={{ background: accent }}
          aria-hidden="true"
        />
        {categoryLabel}
      </span>
      {site.tags.slice(0, 2).map((tag) => (
        <span key={tag} className="tag-pill">
          #{tag}
        </span>
      ))}
      {site.featured ? (
        <span className="inline-flex shrink-0 items-center gap-1 rounded-[5px] border border-line px-1.5 py-0.5 font-mono text-[10px] tracking-[0.1em] text-accent uppercase">
          <StarIcon className="h-3 w-3" />
          feat
        </span>
      ) : null}
      <span className="ml-auto shrink-0 font-mono text-[11px] whitespace-nowrap text-muted">
        added <RelativeDate iso={site.addedAt} />
      </span>
    </div>
  );
}

/**
 * A single entry in the collection. `grid` is the browser-frame plate used by
 * the index (and category/tag pages); `list` is a wide row with the preview on
 * the left; `compact` is a one-line row for dense scanning.
 */
export function SiteCard({
  site,
  categoryLabel,
  categoryAccent,
  index,
  priority = false,
  view = "grid",
  className,
}: SiteCardProps) {
  const sources = getPreviewSources(site);
  const domain = getDomain(site.url);
  const number = typeof index === "number" ? String(index + 1).padStart(2, "0") : null;
  const accent = categoryAccent ?? site.accent;

  if (view === "compact") {
    return (
      <Link href={`/sites/${site.slug}`} className={cn("facet group", className)}>
        {number ? <span className="row-index tnum w-5">{number}</span> : null}
        <span
          className="h-2 w-2 shrink-0 rounded-full"
          style={{ background: accent }}
          aria-hidden="true"
        />
        <span className="min-w-0 flex-1 truncate font-medium text-paper transition-colors group-hover:text-accent">
          {site.name}
        </span>
        <span className="hidden max-w-[30%] truncate font-mono text-[11px] text-muted md:block">
          {domain}
        </span>
        <span className="hidden shrink-0 font-mono text-[11px] text-muted lg:block">
          <RelativeDate iso={site.addedAt} />
        </span>
      </Link>
    );
  }

  if (view === "list") {
    return (
      <article
        className={cn("site-card group", className)}
        style={{ "--accent": accent } as CSSProperties}
      >
        <div className="flex flex-col sm:flex-row">
          <div className="relative w-full shrink-0 overflow-hidden border-b border-line sm:w-64 sm:border-r sm:border-b-0">
            <div className="browser-bar">
              <span className="browser-dot" />
              <span className="browser-dot" />
              <span className="browser-dot" />
              <span className="browser-url">{domain}</span>
            </div>
            <Link
              href={`/sites/${site.slug}`}
              className="block aspect-16/10"
              aria-label={site.name}
            >
              <SitePreview
                sources={sources}
                name={site.name}
                accent={site.accent}
                priority={priority}
              />
            </Link>
          </div>

          <div className="flex flex-1 flex-col gap-3 p-4">
            <div className="flex items-center gap-2.5">
              <Monogram site={site} className="h-7 w-7 text-sm" />
              <Link
                href={`/sites/${site.slug}`}
                className="min-w-0 flex-1 truncate text-[15px] font-semibold tracking-tight text-paper transition-colors group-hover:text-accent"
              >
                {site.name}
              </Link>
              <a
                href={site.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted transition-colors hover:text-accent"
                aria-label={`Open ${site.name}`}
              >
                <ArrowUpRightIcon className="h-4 w-4" />
              </a>
            </div>
            <p className="line-clamp-3 text-sm leading-relaxed text-muted">{site.description}</p>
            <TagRow site={site} categoryLabel={categoryLabel} accent={accent} className="mt-auto" />
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className={cn("site-card group", className)}
      style={{ "--accent": accent } as CSSProperties}
    >
      <div className="browser-bar">
        <span className="browser-dot" />
        <span className="browser-dot" />
        <span className="browser-dot" />
        <span className="browser-url">{domain}</span>
        <a
          href={site.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-muted transition-colors hover:text-accent"
          aria-label={`Open ${site.name} in a new tab`}
        >
          <ArrowUpRightIcon className="h-3.5 w-3.5" />
        </a>
      </div>

      <Link
        href={`/sites/${site.slug}`}
        className="block border-b border-line"
        aria-label={site.name}
      >
        <div className="aspect-16/10">
          <SitePreview
            sources={sources}
            name={site.name}
            accent={site.accent}
            priority={priority}
          />
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-2.5 p-4">
        <div className="flex items-center gap-2.5">
          <Monogram site={site} className="h-7 w-7 text-sm" />
          <Link
            href={`/sites/${site.slug}`}
            className="min-w-0 flex-1 truncate text-[15px] font-semibold tracking-tight text-paper transition-colors group-hover:text-accent"
          >
            {site.name}
          </Link>
        </div>

        <p className="line-clamp-3 text-[13.5px] leading-relaxed text-muted">{site.description}</p>

        <TagRow
          site={site}
          categoryLabel={categoryLabel}
          accent={accent}
          className="mt-auto pt-1"
        />
      </div>
    </article>
  );
}
