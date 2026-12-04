import fs from "node:fs";
import path from "node:path";

import { CategoriesSchema, SiteSchema, SLUG_RE } from "../src/lib/schema";

const root = process.cwd();
const contentDir = path.join(root, "content");
const sitesDir = path.join(contentDir, "sites");

const red = (value: string) => `\x1b[31m${value}\x1b[0m`;
const green = (value: string) => `\x1b[32m${value}\x1b[0m`;
const yellow = (value: string) => `\x1b[33m${value}\x1b[0m`;
const dim = (value: string) => `\x1b[2m${value}\x1b[0m`;

const errors: string[] = [];
const warnings: string[] = [];

function formatIssues(error: { issues: Array<{ path: PropertyKey[]; message: string }> }) {
  return error.issues
    .map((issue) => `${issue.path.map(String).join(".") || "(root)"}: ${issue.message}`)
    .join("\n      ");
}

function readJson(filePath: string) {
  return JSON.parse(fs.readFileSync(filePath, "utf8")) as unknown;
}

function normalizeUrl(value: string) {
  return value.replace(/\/+$/, "").toLowerCase();
}

/** Extensions checked, in order, for a slug-named preview image. */
const PREVIEW_EXTENSIONS = [".webp", ".avif", ".jpg", ".jpeg", ".png"];

/** True when `public/previews/<slug>.<ext>` exists for a supported extension. */
function hasLocalPreview(slug: string) {
  return PREVIEW_EXTENSIONS.some((extension) =>
    fs.existsSync(path.join(root, "public", "previews", `${slug}${extension}`)),
  );
}

console.log(`\n${dim("Validating content…")}\n`);

if (!fs.existsSync(sitesDir)) {
  console.error(red(`Missing content directory: ${sitesDir}`));
  process.exit(1);
}

let categorySlugs = new Set<string>();

try {
  const parsed = CategoriesSchema.safeParse(readJson(path.join(contentDir, "categories.json")));
  if (!parsed.success) {
    errors.push(`content/categories.json\n      ${formatIssues(parsed.error)}`);
  } else {
    const seen = new Set<string>();
    for (const category of parsed.data) {
      if (seen.has(category.slug)) {
        errors.push(`content/categories.json: duplicate category slug "${category.slug}"`);
      }
      seen.add(category.slug);
    }
    categorySlugs = seen;
  }
} catch (error) {
  errors.push(`content/categories.json: ${(error as Error).message}`);
}

const files = fs
  .readdirSync(sitesDir)
  .filter((file) => file.endsWith(".json"))
  .sort();

if (files.length === 0) {
  errors.push("content/sites: no site files found");
}

const seenSlugs = new Set<string>();
const seenUrls = new Map<string, string>();
const tagUsage = new Map<string, number>();
const categoryUsage = new Map<string, number>();
const missingPreview: string[] = [];
let featuredCount = 0;

for (const file of files) {
  const label = `content/sites/${file}`;
  const slug = file.replace(/\.json$/, "");

  if (!SLUG_RE.test(slug)) {
    errors.push(`${label}: file name "${slug}" must be lowercase kebab-case`);
    continue;
  }

  if (seenSlugs.has(slug)) {
    errors.push(`${label}: duplicate slug "${slug}"`);
  }
  seenSlugs.add(slug);

  let parsed;
  try {
    parsed = SiteSchema.safeParse(readJson(path.join(sitesDir, file)));
  } catch (error) {
    errors.push(`${label}: invalid JSON — ${(error as Error).message}`);
    continue;
  }

  if (!parsed.success) {
    errors.push(`${label}\n      ${formatIssues(parsed.error)}`);
    continue;
  }

  const site = parsed.data;

  if (!categorySlugs.has(site.category)) {
    errors.push(`${label}: category "${site.category}" is not defined in content/categories.json`);
  }
  categoryUsage.set(site.category, (categoryUsage.get(site.category) ?? 0) + 1);

  const normalized = normalizeUrl(site.url);
  const duplicateUrl = seenUrls.get(normalized);
  if (duplicateUrl) {
    errors.push(`${label}: URL already used by ${duplicateUrl}`);
  }
  seenUrls.set(normalized, label);

  if (site.featured) {
    featuredCount += 1;
  }

  for (const tag of site.tags) {
    tagUsage.set(tag, (tagUsage.get(tag) ?? 0) + 1);
  }

  if (site.preview?.startsWith("/")) {
    const previewPath = path.join(root, "public", site.preview.replace(/^\/+/, ""));
    if (!fs.existsSync(previewPath)) {
      errors.push(`${label}: preview "${site.preview}" does not exist in public/`);
    }
  }

  if (!site.preview && !hasLocalPreview(slug)) {
    missingPreview.push(slug);
  }

  const addedAt = new Date(`${site.addedAt}T00:00:00Z`).getTime();
  const now = Date.now();
  if (Number.isFinite(addedAt) && addedAt > now + 24 * 60 * 60 * 1000) {
    warnings.push(`${label}: addedAt is in the future (${site.addedAt})`);
  }

  console.log(`${green("✓")} ${site.name} ${dim(`(${file})`)}`);
}

for (const category of categorySlugs) {
  if (!categoryUsage.get(category)) {
    warnings.push(`content/categories.json: category "${category}" has no sites yet`);
  }
}

if (featuredCount === 0) {
  warnings.push(
    "content/sites: no featured sites — the home page will show an empty featured section",
  );
}
if (featuredCount > 8) {
  warnings.push(`content/sites: ${featuredCount} featured sites — consider keeping this to 4–6`);
}

if (missingPreview.length > 0) {
  warnings.push(
    `${missingPreview.length} site(s) have no preview image — their cards will show the monogram. Add public/previews/<slug>.jpg for: ${missingPreview.join(", ")}`,
  );
}

console.log("");

if (warnings.length > 0) {
  console.log(yellow(`Warnings (${warnings.length})`));
  for (const warning of warnings) {
    console.log(`  ${yellow("!")} ${warning}`);
  }
  console.log("");
}

if (errors.length > 0) {
  console.error(red(`Errors (${errors.length})`));
  for (const error of errors) {
    console.error(`  ${red("✗")} ${error}`);
  }
  console.error("");
  process.exit(1);
}

console.log(
  green(
    `All good — ${files.length} sites, ${categorySlugs.size} categories, ${tagUsage.size} tags.`,
  ),
);
