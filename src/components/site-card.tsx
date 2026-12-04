import Link from "next/link";
import type { CSSProperties } from "react";

import { ArrowUpRightIcon } from "@/components/icons";
import { SitePreview } from "@/components/site-preview";
import type { Site } from "@/lib/schema";
import { cn, getDomain, getPreviewSources } from "@/lib/utils";

export type SiteCardView = "grid" | "list" | "compact";

type SiteCardProps = {
  site: Site;
  categoryLabel: string;
  index?: number;
  priority?: boolean;
  view?: SiteCardView;
  className?: string;
};

/**
 * A single directory entry. Three layouts share the same data:
 * `grid` (default, image on top), `list` (image beside the copy) and `compact`
 * (a text-only row for dense scanning).
 */
export function SiteCard({
  site,
  categoryLabel,
  index = 0,
  priority = false,
  view = "grid",
  className,
}: SiteCardProps) {
  const sources = getPreviewSources(site);
  const domain = getDomain(site.url);
  const style = {
    "--accent": site.accent,
    animationDelay: `${Math.min(index, 12) * 45}ms`,
  } as CSSProperties;

  if (view === "compact") {
    return (
      <Link
        href={`/sites/${site.slug}`}
        className={cn(
          "group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-white/[0.035] sm:gap-4",
          className,
        )}
      >
        <span
          className="h-2 w-2 shrink-0 rounded-full"
          style={{ background: site.accent }}
          aria-hidden="true"
        />
        <span className="min-w-0 flex-1 truncate text-sm font-medium text-paper transition-colors group-hover:text-lime">
          {site.name}
        </span>
        <span className="hidden max-w-[38%] truncate font-mono text-[11px] text-muted md:block">
          {domain}
        </span>
        <span className="hidden shrink-0 rounded-full border border-line px-2 py-0.5 font-mono text-[10px] tracking-wide text-muted lg:inline-flex">
          {categoryLabel}
        </span>
        <ArrowUpRightIcon className="h-3.5 w-3.5 shrink-0 text-muted transition-colors group-hover:text-lime" />
      </Link>
    );
  }

  const meta = (
    <div className="flex items-center justify-between gap-3">
      <span className="font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
        {categoryLabel}
      </span>
      {site.featured ? (
        <span className="rounded-full border border-lime/30 bg-lime/10 px-2 py-0.5 font-mono text-[10px] tracking-wider text-lime uppercase">
          Featured
        </span>
      ) : null}
    </div>
  );

  const footer = (
    <div className="mt-auto flex items-center justify-between gap-3 pt-4">
      <span className="truncate font-mono text-[11px] text-muted/80">{domain}</span>
      <span className="inline-flex items-center gap-1 text-xs font-medium text-muted transition-colors duration-200 group-hover:text-lime">
        View
        <ArrowUpRightIcon className="h-3.5 w-3.5" />
      </span>
    </div>
  );

  const browserBar = (
    <div className="browser-bar absolute inset-x-0 top-0 z-10" aria-hidden="true">
      <span className="browser-dot" />
      <span className="browser-dot" />
      <span className="browser-dot" />
      <span className="browser-url">{domain}</span>
    </div>
  );

  if (view === "list") {
    return (
      <article className={cn("site-card group animate-rise", className)} style={style}>
        <Link
          href={`/sites/${site.slug}`}
          className="flex h-full flex-col rounded-[1.35rem] sm:flex-row"
          aria-label={`${site.name} — ${site.tagline}`}
        >
          <div className="relative aspect-16/10 shrink-0 overflow-hidden sm:aspect-4/3 sm:w-72">
            <SitePreview
              sources={sources}
              name={site.name}
              accent={site.accent}
              priority={priority}
            />
            {browserBar}
          </div>

          <div className="flex flex-1 flex-col gap-2.5 p-5">
            {meta}
            <h3 className="text-lg font-semibold tracking-tight text-paper transition-colors duration-200 group-hover:text-lime">
              {site.name}
            </h3>
            <p className="text-sm leading-relaxed text-muted">{site.tagline}</p>
            {footer}
          </div>
        </Link>
      </article>
    );
  }

  return (
    <article className={cn("site-card group animate-rise", className)} style={style}>
      <Link
        href={`/sites/${site.slug}`}
        className="flex h-full flex-col rounded-[1.35rem]"
        aria-label={`${site.name} — ${site.tagline}`}
      >
        <div className="relative aspect-4/3">
          <SitePreview
            sources={sources}
            name={site.name}
            accent={site.accent}
            priority={priority}
          />
          {browserBar}
        </div>

        <div className="flex flex-1 flex-col gap-2.5 p-5">
          {meta}
          <h3 className="text-lg font-semibold tracking-tight text-paper transition-colors duration-200 group-hover:text-lime">
            {site.name}
          </h3>
          <p className="text-sm leading-relaxed text-muted">{site.tagline}</p>
          {footer}
        </div>
      </Link>
    </article>
  );
}
