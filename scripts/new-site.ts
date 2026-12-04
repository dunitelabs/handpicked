import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";

import { CategoriesSchema, SiteSchema, SLUG_RE } from "../src/lib/schema";

const root = process.cwd();

function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

async function main() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

  const categories = CategoriesSchema.parse(
    JSON.parse(fs.readFileSync(path.join(root, "content/categories.json"), "utf8")),
  );

  console.log("\nAdd a site to Handpicked\n");
  console.log("Categories:");
  for (const category of categories) {
    console.log(`  ${category.slug.padEnd(14)} ${category.name}`);
  }
  console.log("");

  const name = (await rl.question("Site name: ")).trim();
  const url = (await rl.question("URL (https://…): ")).trim();
  const tagline = (await rl.question("Tagline: ")).trim();
  const description = (await rl.question("Description (60–320 chars): ")).trim();
  const note = (await rl.question("Curator note (optional): ")).trim();
  const category = (await rl.question("Category slug: ")).trim().toLowerCase();
  const tagsInput = (await rl.question("Tags (comma separated): ")).trim();
  const accent = (await rl.question("Accent hex [#d8ff4f]: ")).trim();
  const addedAt = (await rl.question(`Date added [${today()}]: `)).trim();
  const featuredInput = (await rl.question("Featured? (y/N): ")).trim().toLowerCase();

  rl.close();

  const slug = slugify(name);
  if (!SLUG_RE.test(slug)) {
    console.error(`Could not derive a valid slug from "${name}". Rename the site and try again.`);
    process.exit(1);
  }

  const tags = [
    ...new Set(
      tagsInput
        .split(",")
        .map((tag) => slugify(tag.trim()))
        .filter(Boolean),
    ),
  ];

  const candidate = {
    name,
    url,
    tagline,
    description,
    ...(note ? { note } : {}),
    category,
    tags,
    featured: featuredInput === "y" || featuredInput === "yes",
    addedAt: addedAt || today(),
    accent: accent || "#d8ff4f",
  };

  const parsed = SiteSchema.safeParse(candidate);
  if (!parsed.success) {
    console.error("\nThe entry is not valid yet:\n");
    for (const issue of parsed.error.issues) {
      console.error(`  ${issue.path.map(String).join(".") || "(root)"}: ${issue.message}`);
    }
    console.error("");
    process.exit(1);
  }

  if (!categories.some((item) => item.slug === category)) {
    console.error(`\nUnknown category "${category}". Pick one from content/categories.json.\n`);
    process.exit(1);
  }

  const target = path.join(root, "content/sites", `${slug}.json`);
  if (fs.existsSync(target)) {
    console.error(
      `\ncontent/sites/${slug}.json already exists. Choose a different name or edit it.\n`,
    );
    process.exit(1);
  }

  fs.writeFileSync(target, `${JSON.stringify(parsed.data, null, 2)}\n`, "utf8");
  console.log(`\nCreated content/sites/${slug}.json`);
  console.log("Next: pnpm validate && pnpm dev\n");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
