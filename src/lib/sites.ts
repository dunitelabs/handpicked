import fs from "node:fs";
import path from "node:path";

import { CategoriesSchema, SiteSchema, type Category, type Site } from "./schema";

const contentDir = path.join(process.cwd(), "content");
const sitesDir = path.join(contentDir, "sites");
const previewsDir = path.join(process.cwd(), "public", "previews");

/** Extensions checked, in order, for a slug-named preview image. */
const PREVIEW_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".avif"] as const;

type Content = {
  sites: Site[];
  categories: Category[];
};

const shouldCache = process.env.NODE_ENV === "production";
let cached: Content | null = null;

function readJson<T>(filePath: string): T {
  return JSON.parse(fs.readFileSync(filePath, "utf8")) as T;
}

/**
 * Previews are manual: drop `public/previews/<slug>.<ext>` and it is picked up
 * with no JSON change. An explicit `preview` field in the site JSON still wins,
 * so a remote URL or a differently named file can be used when needed.
 */
function findLocalPreview(slug: string): string | undefined {
  for (const extension of PREVIEW_EXTENSIONS) {
    if (fs.existsSync(path.join(previewsDir, `${slug}${extension}`))) {
      return `/previews/${slug}${extension}`;
    }
  }
  return undefined;
}

function loadContent(): Content {
  if (shouldCache && cached) {
    return cached;
  }

  const categories = CategoriesSchema.parse(readJson(path.join(contentDir, "categories.json")));

  const sites = fs
    .readdirSync(sitesDir)
    .filter((file) => file.endsWith(".json"))
    .map((file) => {
      const slug = file.replace(/\.json$/, "");
      const parsed = SiteSchema.parse(readJson(path.join(sitesDir, file)));
      return { ...parsed, preview: parsed.preview ?? findLocalPreview(slug), slug } satisfies Site;
    })
    // Newest first. Deterministic tiebreaker keeps builds stable.
    .sort((a, b) =>
      a.addedAt === b.addedAt ? a.slug.localeCompare(b.slug) : a.addedAt < b.addedAt ? 1 : -1,
    );

  cached = { sites, categories };
  return cached;
}

export function getCategories(): Category[] {
  return loadContent().categories;
}

export function getSites(): Site[] {
  return loadContent().sites;
}

export function getCategory(slug: string): Category | undefined {
  return getCategories().find((category) => category.slug === slug);
}

export function getSite(slug: string): Site | undefined {
  return getSites().find((site) => site.slug === slug);
}

export function getFeaturedSites(): Site[] {
  return getSites().filter((site) => site.featured);
}

export function getSitesByCategory(categorySlug: string): Site[] {
  return getSites().filter((site) => site.category === categorySlug);
}

export function getSitesByTag(tag: string): Site[] {
  return getSites().filter((site) => site.tags.includes(tag));
}

export type TagCount = { tag: string; count: number };

export function getTags(): TagCount[] {
  const counts = new Map<string, number>();
  for (const site of getSites()) {
    for (const tag of site.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }

  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => (b.count === a.count ? a.tag.localeCompare(b.tag) : b.count - a.count));
}

export function getCategoryCounts(): Array<Category & { count: number }> {
  const sites = getSites();
  return getCategories().map((category) => ({
    ...category,
    count: sites.filter((site) => site.category === category.slug).length,
  }));
}

/** Related sites: same category first, then shared tags. */
export function getRelatedSites(site: Site, limit = 3): Site[] {
  return getSites()
    .filter((candidate) => candidate.slug !== site.slug)
    .map((candidate) => {
      const sharedTags = candidate.tags.filter((tag) => site.tags.includes(tag)).length;
      const sameCategory = candidate.category === site.category ? 1 : 0;
      return { candidate, score: sameCategory * 2 + sharedTags };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) =>
      b.score === a.score ? a.candidate.slug.localeCompare(b.candidate.slug) : b.score - a.score,
    )
    .slice(0, limit)
    .map(({ candidate }) => candidate);
}

/** Latest deterministic content date, used for sitemap and RSS timestamps. */
export function getLatestSiteDate(): string {
  const dates = getSites().map((site) => site.addedAt);
  return dates.sort().at(-1) ?? "2026-01-01";
}

export function getStats() {
  return {
    sites: getSites().length,
    categories: getCategories().length,
    tags: getTags().length,
  };
}
