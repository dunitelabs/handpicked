import { siteConfig } from "@/lib/config";
import { getLatestSiteDate, getSites } from "@/lib/sites";
import { escapeXml } from "@/lib/utils";

export function GET() {
  const sites = getSites().slice(0, 30);
  const latest = getLatestSiteDate();
  const lastBuildDate = new Date(`${latest}T00:00:00Z`).toUTCString();

  const items = sites
    .map((site) => {
      const url = `${siteConfig.url}/sites/${site.slug}`;
      const pubDate = new Date(`${site.addedAt}T00:00:00Z`).toUTCString();

      return `    <item>
      <title>${escapeXml(`${site.name} — ${site.tagline}`)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <pubDate>${pubDate}</pubDate>
      <category>${escapeXml(site.category)}</category>
      <description>${escapeXml(site.description)}</description>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(siteConfig.name)}</title>
    <link>${escapeXml(siteConfig.url)}</link>
    <description>${escapeXml(siteConfig.description)}</description>
    <language>en</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${escapeXml(`${siteConfig.url}/feed.xml`)}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
    },
  });
}
