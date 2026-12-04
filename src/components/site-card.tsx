import Link from "next/link";
import type { CSSProperties } from "react";

import { ArrowUpRightIcon } from "@/components/icons";
import { SitePreview } from "@/components/site-preview";
import type { Site } from "@/lib/schema";
import { cn, getDomain, getPreviewSources } from "@/lib/utils";

type SiteCardProps = {
  site: Site;
  categoryLabel: string;
  index?: number;
  priority?: boolean;
  className?: string;
};

export function SiteCard({
  site,
  categoryLabel,
  index = 0,
  priority = false,
  className,
}: SiteCardProps) {
  const sources = getPreviewSources(site);

  return (
    <article
      className={cn("site-card group animate-rise", className)}
      style={
        {
          "--accent": site.accent,
          animationDelay: `${Math.min(index, 12) * 55}ms`,
        } as CSSProperties
      }
    >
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
          <div className="browser-bar absolute inset-x-0 top-0 z-10" aria-hidden="true">
            <span className="browser-dot" />
            <span className="browser-dot" />
            <span className="browser-dot" />
            <span className="browser-url">{getDomain(site.url)}</span>
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-2.5 p-5">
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

          <h3 className="text-lg font-semibold tracking-tight text-paper transition-colors duration-200 group-hover:text-lime">
            {site.name}
          </h3>
          <p className="text-sm leading-relaxed text-muted">{site.tagline}</p>

          <div className="mt-auto flex items-center justify-between gap-3 pt-4">
            <span className="truncate font-mono text-[11px] text-muted/80">
              {getDomain(site.url)}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-muted transition-colors duration-200 group-hover:text-lime">
              View
              <ArrowUpRightIcon className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
