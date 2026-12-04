/** Joins class names, dropping falsy values. */
export function cn(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

/** Returns a readable hostname for a URL, without the leading "www.". */
export function getDomain(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/** Formats an ISO date (YYYY-MM-DD) deterministically, independent of server timezone. */
export function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}

/** A friendly relative age for an ISO date: "today", "yesterday", "3 days ago", … */
export function relativeFromToday(iso: string) {
  const then = Date.parse(`${iso}T00:00:00Z`);
  if (Number.isNaN(then)) {
    return iso;
  }
  const days = Math.max(0, Math.round((Date.now() - then) / 86_400_000));
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 7) return `${days} days ago`;
  if (days < 30) {
    const weeks = Math.round(days / 7);
    return weeks === 1 ? "last week" : `${weeks} weeks ago`;
  }
  if (days < 365) {
    const months = Math.round(days / 30);
    return months === 1 ? "last month" : `${months} months ago`;
  }
  const years = Math.round(days / 365);
  return years === 1 ? "last year" : `${years} years ago`;
}

export function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function absoluteUrl(pathname: string) {
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://handpicked.dunitelabs.com").replace(
    /\/+$/,
    "",
  );
  return `${base}${pathname.startsWith("/") ? pathname : `/${pathname}`}`;
}

/**
 * Preview sources for a site, tried in order by the client preview component.
 *
 * Previews are manual by design. Add an image at `public/previews/<slug>.jpg`
 * (any supported extension) or set the site's `preview` field, and it is shown
 * as-is. Sites without an image fall back to the accent-tinted monogram.
 *
 * Live screenshot services are unreliable for the JavaScript-heavy sites this
 * directory favours — they often return placeholders — so they are opt-in:
 * set `PREVIEW_REMOTE_FALLBACK=true` to use them when no image is set.
 */
export function getPreviewSources(site: { url: string; preview?: string }): string[] {
  if (site.preview) {
    return [site.preview];
  }

  if (process.env.PREVIEW_REMOTE_FALLBACK === "true") {
    return [
      `https://image.thum.io/get/width/1280/crop/960/noanimate/${site.url}`,
      `https://s.wordpress.com/mshots/v1/${encodeURIComponent(site.url)}?w=1280&h=960`,
    ];
  }

  return [];
}
