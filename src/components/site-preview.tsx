"use client";

import { useEffect, useState, type CSSProperties } from "react";

import { cn } from "@/lib/utils";

type SitePreviewProps = {
  sources: string[];
  name: string;
  accent: string;
  alt?: string;
  className?: string;
  priority?: boolean;
  /** How long to wait for one source before trying the next, in ms. */
  timeoutMs?: number;
};

/**
 * Renders a live screenshot of a site with a resilient fallback chain:
 * each source gets `timeoutMs`, then we move to the next. If every source
 * fails, an accent-tinted monogram stays in place, so cards never look broken.
 */
export function SitePreview({
  sources,
  name,
  accent,
  alt = "",
  className,
  priority = false,
  timeoutMs = 20000,
}: SitePreviewProps) {
  const [index, setIndex] = useState(0);
  const [loaded, setLoaded] = useState(false);

  const failed = index >= sources.length;
  const src = sources[index];
  const monogram = name.trim().charAt(0).toUpperCase();

  useEffect(() => {
    if (loaded || failed || !src) {
      return;
    }

    const timer = window.setTimeout(() => setIndex((current) => current + 1), timeoutMs);
    return () => window.clearTimeout(timer);
  }, [loaded, failed, src, timeoutMs, index]);

  return (
    <div className={cn("preview", className)} style={{ "--accent": accent } as CSSProperties}>
      <div className="preview-fallback" aria-hidden="true" />
      <div className="preview-monogram" aria-hidden="true">
        {monogram}
      </div>

      {!failed && src ? (
        // eslint-disable-next-line @next/next/no-img-element -- third-party screenshot services, no optimizer needed
        <img
          key={src}
          src={src}
          alt={alt}
          width={1280}
          height={960}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={priority ? "high" : "low"}
          referrerPolicy="no-referrer"
          onLoad={() => setLoaded(true)}
          onError={() => {
            setLoaded(false);
            setIndex((current) => current + 1);
          }}
          className={cn("preview-image", loaded ? "opacity-100" : "opacity-0")}
        />
      ) : null}

      {!loaded && !failed ? <div className="preview-shimmer" aria-hidden="true" /> : null}
    </div>
  );
}
