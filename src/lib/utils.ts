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
 * Screenshot sources for a site, tried in order by the client preview component.
 * A local `preview` path (e.g. /previews/site.jpg) always wins, so contributors
 * can pin a stable image when a third-party service misbehaves.
 */
export function getPreviewSources(site: { url: string; preview?: string }): string[] {
  if (site.preview) {
    return [site.preview];
  }

  return [
    `https://image.thum.io/get/width/1280/crop/960/noanimate/${site.url}`,
    `https://s.wordpress.com/mshots/v1/${encodeURIComponent(site.url)}?w=1280&h=960`,
  ];
}
