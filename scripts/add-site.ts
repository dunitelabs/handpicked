import fs from "node:fs";
import path from "node:path";

import { CategoriesSchema, SiteSchema, SLUG_RE, type SiteData } from "../src/lib/schema";
import { optimizePreviews } from "./lib/previews";

/**
 * One-command importer.
 *
 *   pnpm add-site https://example.com
 *
 * Fetches the page, reads its Open Graph / meta tags, picks a category and tags
 * from the existing vocabulary, pulls the OG image into `public/previews/`, and
 * writes `content/sites/<slug>.json`. Everything it guesses is printed as a
 * report, flagged fields included, so a human can correct the copy before the
 * entry is committed.
 *
 * Any field can be overridden:
 *
 *   pnpm add-site https://example.com --category=code --tags=webgl,3d \
 *     --tagline="…" --description="…" --name="…" --accent=#7dffc4
 *
 * Add `--dry` to see the report without writing anything, or `--no-preview` to
 * skip the OG image.
 */

const root = process.cwd();
const sitesDir = path.join(root, "content", "sites");
const previewsDir = path.join(root, "public", "previews");
const USER_AGENT = "HandpickedBot/1.0 (+https://handpicked.dunitelabs.com)";

const dim = (value: string) => `\x1b[2m${value}\x1b[0m`;
const bold = (value: string) => `\x1b[1m${value}\x1b[0m`;
const green = (value: string) => `\x1b[32m${value}\x1b[0m`;
const yellow = (value: string) => `\x1b[33m${value}\x1b[0m`;
const red = (value: string) => `\x1b[31m${value}\x1b[0m`;

type Flags = Record<string, string | boolean>;

type PageMeta = {
  title?: string;
  meta: Record<string, string>;
  canonical?: string;
  themeColor?: string;
  paragraphs: string[];
  finalUrl: string;
};

type Suggestion = {
  data: SiteData;
  notes: string[];
  needsReview: string[];
};

/* -------------------------------------------------------------------------- */
/* Text helpers                                                               */
/* -------------------------------------------------------------------------- */

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  ndash: "–",
  mdash: "—",
  hellip: "…",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
  middot: "·",
  bull: "•",
  times: "×",
};

function decodeEntities(value: string) {
  return value
    .replace(/&#x([0-9a-f]+);/gi, (match, hex: string) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) ? safeFromCodePoint(code, match) : match;
    })
    .replace(/&#(\d+);/g, (match, dec: string) => {
      const code = Number(dec);
      return Number.isFinite(code) ? safeFromCodePoint(code, match) : match;
    })
    .replace(/&([a-z]+);/gi, (match, name: string) => ENTITIES[name.toLowerCase()] ?? match);
}

function safeFromCodePoint(code: number, fallback: string) {
  try {
    return String.fromCodePoint(code);
  } catch {
    return fallback;
  }
}

function cleanText(value: string) {
  return decodeEntities(value)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Truncates on a word boundary, appending an ellipsis when it cuts. */
function clampWords(value: string, max: number) {
  const text = value.trim();
  if (text.length <= max) {
    return text;
  }
  const cut = text.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.5 ? cut.slice(0, lastSpace) : cut).replace(/[,;:.!?-]+$/, "")}…`;
}

function firstSentence(value: string) {
  const match = /^(.+?[.!?])(\s|$)/.exec(value.trim());
  return match ? match[1] : value.trim();
}

function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function titleCase(value: string) {
  return value
    .split(/[\s-]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

/* -------------------------------------------------------------------------- */
/* Fetching + parsing                                                         */
/* -------------------------------------------------------------------------- */

function parseAttributes(tag: string) {
  const attributes: Record<string, string> = {};
  const pattern = /([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(tag)) !== null) {
    attributes[match[1].toLowerCase()] = match[2] ?? match[3] ?? match[4] ?? "";
  }
  return attributes;
}

/** A failure to reach the host at all, as opposed to an answer from it. */
class UnreachableError extends Error {
  constructor(cause: unknown) {
    super("The host could not be reached.");
    this.name = "UnreachableError";
    this.cause = cause;
  }
}

async function readPage(url: string): Promise<PageMeta> {
  let response: Response;
  try {
    response = await fetch(url, {
      redirect: "follow",
      headers: {
        "user-agent": USER_AGENT,
        accept: "text/html,application/xhtml+xml",
        "accept-language": "en",
      },
      signal: AbortSignal.timeout(25_000),
    });
  } catch (error) {
    throw new UnreachableError(error);
  }

  if (!response.ok) {
    throw new Error(`The site answered ${response.status} ${response.statusText}.`);
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("html")) {
    throw new Error(`That URL is not an HTML page (${contentType || "unknown type"}).`);
  }

  const html = await response.text();
  const finalUrl = response.url || url;

  const meta: Record<string, string> = {};
  for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) {
    const attributes = parseAttributes(tag);
    const key = (attributes.property ?? attributes.name ?? "").toLowerCase();
    const content = attributes.content;
    if (key && content && !(key in meta)) {
      meta[key] = content;
    }
  }

  let canonical: string | undefined;
  let themeColor: string | undefined;
  for (const tag of html.match(/<link\b[^>]*>/gi) ?? []) {
    const attributes = parseAttributes(tag);
    const rel = (attributes.rel ?? "").toLowerCase();
    if (rel === "canonical" && attributes.href) {
      canonical = attributes.href;
    }
    if (rel === "mask-icon" || rel === "icon") {
      themeColor ??= attributes.color;
    }
  }

  const title = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1];

  const body = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ");

  const paragraphs = (body.match(/<p\b[^>]*>([\s\S]*?)<\/p>/gi) ?? [])
    .map((block) => cleanText(block))
    .filter((text) => text.length >= 40)
    .slice(0, 12);

  return {
    title: title ? cleanText(title) : undefined,
    meta,
    canonical,
    themeColor: themeColor ?? meta["theme-color"],
    paragraphs,
    finalUrl,
  };
}

/**
 * Reads a page, retrying once against the host with `www.` toggled — a typed
 * apex domain is exactly as valid as a written-out subdomain.
 */
async function fetchPage(url: string): Promise<PageMeta> {
  try {
    return await readPage(url);
  } catch (error) {
    if (!(error instanceof UnreachableError)) {
      throw error;
    }

    const parsed = new URL(url);
    const alternate = new URL(url);
    alternate.hostname = parsed.hostname.startsWith("www.")
      ? parsed.hostname.slice(4)
      : `www.${parsed.hostname}`;

    try {
      const page = await readPage(alternate.toString());
      console.log(`  ${dim(`(reached via ${alternate.hostname})`)}`);
      return page;
    } catch {
      throw error;
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Guessing the fields                                                        */
/* -------------------------------------------------------------------------- */

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  design: [
    "portfolio",
    "designer",
    "studio",
    "agency",
    "branding",
    "typography",
    "typeface",
    "font",
    "interface",
    "illustration",
    "graphic",
    "web design",
    "css",
    "design system",
    "art direction",
    "creative",
    "visual identity",
  ],
  experiments: [
    "toy",
    "toys",
    "game",
    "games",
    "playground",
    "experiment",
    "weird",
    "silly",
    "pointless",
    "sandbox",
    "generator",
    "easter egg",
    "quiz",
    "doodle",
  ],
  data: [
    "data",
    "visualization",
    "visualisation",
    "chart",
    "charts",
    "dashboard",
    "statistics",
    "dataset",
    "census",
    "economy",
    "infographic",
    "dataviz",
    "metrics",
  ],
  science: [
    "space",
    "nasa",
    "astronomy",
    "planet",
    "satellite",
    "telescope",
    "physics",
    "biology",
    "chemistry",
    "climate",
    "ocean",
    "quantum",
    "genome",
    "geology",
    "universe",
  ],
  music: [
    "music",
    "audio",
    "sound",
    "radio",
    "synth",
    "synthesizer",
    "album",
    "beat",
    "instrument",
    "podcast",
    "vinyl",
    "listen",
    "ambient",
  ],
  reading: [
    "essay",
    "essays",
    "article",
    "journal",
    "magazine",
    "writing",
    "writer",
    "archive",
    "library",
    "book",
    "books",
    "newsletter",
    "reading",
    "literature",
    "poetry",
    "interview",
    "stories",
  ],
  code: [
    "code",
    "coding",
    "shader",
    "shaders",
    "webgl",
    "canvas",
    "graphics",
    "gpu",
    "glsl",
    "three.js",
    "javascript",
    "webgpu",
    "rendering",
    "creative coding",
    "demoscene",
  ],
  culture: [
    "community",
    "forum",
    "collective",
    "collection",
    "museum",
    "art",
    "artist",
    "culture",
    "social",
    "club",
    "curation",
    "curator",
    "internet history",
    "movement",
    "people",
  ],
};

const TAG_KEYWORDS: Record<string, string[]> = {
  "data-viz": ["data visualization", "visualisation", "dataviz", "chart", "graph", "infographic"],
  "easter-eggs": ["easter egg", "hidden feature", "secret"],
  "open-data": ["open data", "public dataset", "api"],
  "slow-web": ["slow web", "mindful", "calm", "quiet", "no algorithm"],
  singleplayer: ["single player", "single-player", "solo"],
  "3d": ["3d", "three.js", "threejs", "3d model"],
  glsl: ["shader", "shaders", "glsl", "fragment"],
  webgl: ["webgl", "gpu", "canvas"],
  desktop: ["desktop", "window", "windows", "finder", "operating system"],
  retro: ["retro", "vintage", "pixel", "80s", "90s", "nostalgia"],
  maps: ["map", "maps", "atlas", "geography"],
  space: ["space", "nasa", "planet", "orbit", "satellite", "galaxy"],
  science: ["science", "physics", "biology", "chemistry"],
  editorial: ["editorial", "magazine", "issue"],
  essays: ["essay", "essays", "longform", "long read"],
  journalism: ["journalism", "reported", "newsroom"],
  philosophy: ["philosophy", "philosophical", "ethics"],
  literature: ["literature", "poetry", "novel", "fiction"],
  typography: ["typography", "typeface", "font", "lettering"],
  illustration: ["illustration", "illustrator", "drawing", "drawings"],
  photography: ["photography", "photographer", "photos"],
  product: ["product", "startup", "app"],
  saas: ["saas", "subscription", "pricing"],
  agencies: ["agency", "agencies", "studio"],
  portfolio: ["portfolio", "case study", "client work"],
  curation: ["curated", "curation", "handpicked", "collection"],
  community: ["community", "forum", "members"],
  culture: ["culture", "internet culture"],
  archive: ["archive", "archives", "digital library"],
  collections: ["collection", "collections", "library"],
  gallery: ["gallery", "exhibition", "showcase"],
  charts: ["chart", "charts", "graph"],
  games: ["game", "games", "play", "player"],
  interactive: ["interactive", "interact", "explore"],
  simulation: ["simulation", "simulate", "model"],
  radio: ["radio", "station", "broadcast"],
  ambient: ["ambient", "background", "lo-fi"],
  minimalism: ["minimal", "minimalism", "minimalist"],
  inspiration: ["inspiration", "inspire", "collection of"],
  curiosity: ["curious", "curiosity", "discover"],
  education: ["education", "learn", "learning", "lesson"],
  research: ["research", "study", "paper"],
  world: ["world", "global", "countries"],
  vibes: ["vibes", "atmosphere", "mood"],
  parody: ["parody", "spoof", "satire"],
};

function scoreKeywords(text: string, keywords: string[]) {
  let score = 0;
  const matched: string[] = [];
  for (const keyword of keywords) {
    const hits = text.split(keyword).length - 1;
    if (hits > 0) {
      score += hits * (keyword.includes(" ") ? 3 : 1);
      matched.push(keyword);
    }
  }
  return { score, matched };
}

function guessCategory(
  text: string,
  categories: Array<{ slug: string; name: string }>,
): { slug: string; matched: string[]; score: number } {
  let best = { slug: categories[0]?.slug ?? "design", matched: [] as string[], score: 0 };
  for (const category of categories) {
    const keywords = CATEGORY_KEYWORDS[category.slug] ?? [];
    const { score, matched } = scoreKeywords(text, keywords);
    if (score > best.score) {
      best = { slug: category.slug, matched, score };
    }
  }
  return best;
}

function guessTags(text: string, vocabulary: string[], limit = 3) {
  const scored = vocabulary
    .map((tag) => {
      const keywords = TAG_KEYWORDS[tag] ?? [];
      const wordScore = scoreKeywords(text, [tag.replace(/-/g, " "), tag]).score;
      const keywordScore = scoreKeywords(text, keywords).score;
      return { tag, score: wordScore + keywordScore * 2 };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.tag.localeCompare(b.tag));

  return scored.slice(0, limit).map((entry) => entry.tag);
}

function toHexColor(value?: string) {
  if (!value) {
    return undefined;
  }
  const input = value.trim().toLowerCase();
  let hex: string | undefined;
  const shortHex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(input);
  if (shortHex) {
    hex = shortHex[1].length === 3 ? shortHex[1].replace(/./g, (c) => c + c) : shortHex[1];
  } else {
    const rgb = /^rgba?\(\s*(\d{1,3})[,\s]+(\d{1,3})[,\s]+(\d{1,3})/.exec(input);
    if (!rgb) {
      return undefined;
    }
    hex = rgb
      .slice(1, 4)
      .map((channel) => Number(channel).toString(16).padStart(2, "0"))
      .join("");
  }

  // Near-black and near-white accents read as a bug (invisible chips, flat
  // monograms), so let the caller fall back to the category colour.
  const [r, g, b] = [0, 2, 4].map((offset) => Number.parseInt(hex!.slice(offset, offset + 2), 16));
  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  if (luminance < 0.14 || luminance > 0.93) {
    return undefined;
  }

  return `#${hex}`;
}

function deriveSuggestion(
  page: PageMeta,
  categories: Array<{ slug: string; name: string; accent: string }>,
  vocabulary: string[],
  flags: Flags,
): Suggestion {
  const notes: string[] = [];
  const needsReview: string[] = [];
  const meta = page.meta;

  const hostname = new URL(page.finalUrl).hostname.replace(/^www\./, "");
  const brandFromHost = titleCase(hostname.split(".")[0].replace(/[-_]+/g, " "));

  // Name --------------------------------------------------------------------
  const rawName =
    meta["og:site_name"] ??
    meta["application-name"] ??
    meta["apple-mobile-web-app-title"] ??
    page.title ??
    brandFromHost;
  const name = clampWords(
    cleanText(rawName)
      .replace(/\s+[|–—·•:]\s+.*$/, "")
      .replace(/\s+-\s+.*$/, "")
      .replace(/^(home|welcome)\s*[|–—·•:-]\s*/i, "")
      .replace(/\s*[|–—·•:-]\s*(official site|home ?page|home)$/i, "")
      .trim(),
    60,
  );
  if (!meta["og:site_name"] && !meta["application-name"]) {
    needsReview.push("name");
  }

  // Copy --------------------------------------------------------------------
  // og:description is often a trimmed tagline while <meta name="description">
  // carries the real copy, so the description takes the longest candidate and
  // the tagline prefers the short, punchy one.
  const copyCandidates = [meta["og:description"], meta["twitter:description"], meta.description]
    .map((value) => cleanText(value ?? ""))
    .filter((value) => value.length > 0);

  const descriptionSource = copyCandidates.reduce(
    (longest, candidate) => (candidate.length > longest.length ? candidate : longest),
    "",
  );
  const taglineSource = meta["og:description"] ?? meta.description ?? "";
  const tagline = clampWords(
    cleanText(taglineSource) || firstSentence(cleanText(page.paragraphs[0] ?? "")),
    90,
  );
  if (!tagline) {
    needsReview.push("tagline");
  }

  // Descriptions must be 60–320 characters. When the meta description is short,
  // borrow the opening paragraphs; if the page still has nothing to say, stop
  // and ask for `--description` rather than inventing marketing copy.
  let description = clampWords(cleanText(descriptionSource), 320);
  if (description.length < 60) {
    const extra = page.paragraphs.filter((paragraph) => !description.includes(paragraph));
    if (extra.length > 0) {
      description = clampWords(`${description} ${extra.join(" ")}`.trim(), 320);
    }
  }
  if (description.length < 60) {
    needsReview.push("description");
  }

  // Classification ----------------------------------------------------------
  const pageText = [
    name,
    page.title ?? "",
    meta["og:title"] ?? "",
    descriptionSource,
    meta.keywords ?? "",
    ...page.paragraphs,
    hostname.replace(/[.-]/g, " "),
  ]
    .join(" ")
    .toLowerCase();

  const categoryGuess = guessCategory(pageText, categories);
  if (categoryGuess.score === 0) {
    needsReview.push("category");
  } else {
    notes.push(`category from: ${[...new Set(categoryGuess.matched)].slice(0, 4).join(", ")}`);
  }

  let tags = guessTags(pageText, vocabulary);
  if (tags.length === 0) {
    needsReview.push("tags");
    tags = ["inspiration"];
  }

  const accent =
    toHexColor(page.themeColor) ??
    categories.find((entry) => entry.slug === categoryGuess.slug)?.accent ??
    "#3b82f6";

  const url = (flags.canonical === true ? page.canonical : undefined) ?? page.finalUrl;

  const data: SiteData = {
    name,
    url,
    tagline,
    description,
    category: categoryGuess.slug,
    tags,
    featured: false,
    addedAt: today(),
    accent,
  };

  return { data, notes, needsReview };
}

/* -------------------------------------------------------------------------- */
/* Preview                                                                    */
/* -------------------------------------------------------------------------- */

const IMAGE_EXTENSIONS: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
};

async function downloadPreview(imageUrl: string, slug: string) {
  const response = await fetch(imageUrl, {
    redirect: "follow",
    headers: { "user-agent": USER_AGENT, accept: "image/*" },
    signal: AbortSignal.timeout(25_000),
  });

  if (!response.ok) {
    throw new Error(`Preview image answered ${response.status}.`);
  }

  const type = (response.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
  const extension = IMAGE_EXTENSIONS[type];
  if (!extension) {
    throw new Error(`Preview image has an unsupported type (${type || "unknown"}).`);
  }

  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.length > 12 * 1024 * 1024) {
    throw new Error("Preview image is larger than 12 MB.");
  }

  fs.mkdirSync(previewsDir, { recursive: true });
  const target = path.join(previewsDir, `${slug}${extension}`);
  fs.writeFileSync(target, bytes);
  return { file: path.relative(root, target), bytes: bytes.length };
}

/* -------------------------------------------------------------------------- */
/* CLI                                                                        */
/* -------------------------------------------------------------------------- */

function parseArgs(argv: string[]) {
  const positional: string[] = [];
  const flags: Flags = {};

  for (const argument of argv) {
    if (!argument.startsWith("--")) {
      positional.push(argument);
      continue;
    }
    const [key, ...rest] = argument.slice(2).split("=");
    const value = rest.join("=");
    flags[key] = value === "" ? true : (value ?? true);
  }

  return { positional, flags };
}

function readVocabulary() {
  const tags = new Set<string>();
  for (const file of fs.readdirSync(sitesDir).filter((entry) => entry.endsWith(".json"))) {
    const site = JSON.parse(fs.readFileSync(path.join(sitesDir, file), "utf8")) as {
      tags?: string[];
    };
    for (const tag of site.tags ?? []) {
      tags.add(tag);
    }
  }
  return [...tags].sort();
}

function existingUrls() {
  const urls = new Map<string, string>();
  for (const file of fs.readdirSync(sitesDir).filter((entry) => entry.endsWith(".json"))) {
    const site = JSON.parse(fs.readFileSync(path.join(sitesDir, file), "utf8")) as {
      url?: string;
    };
    if (site.url) {
      urls.set(new URL(site.url).hostname.replace(/^www\./, ""), file.replace(/\.json$/, ""));
    }
  }
  return urls;
}

function normalizeUrl(input: string) {
  const withScheme = /^https?:\/\//i.test(input) ? input : `https://${input}`;
  const url = new URL(withScheme);
  if (url.protocol === "http:") {
    url.protocol = "https:";
  }
  if (url.protocol !== "https:") {
    throw new Error("Only https:// URLs can be added.");
  }
  return url.toString().replace(/\/$/, "");
}

function rows(pairs: Array<[string, string]>) {
  const width = Math.max(...pairs.map(([label]) => label.length));
  return pairs.map(([label, value]) => `  ${dim(label.padEnd(width))}  ${value}`).join("\n");
}

/** Walks the cause chain, which Node's fetch hides behind a bare "fetch failed". */
function describeError(error: unknown) {
  const messages: string[] = [];
  let current: unknown = error;
  for (let depth = 0; depth < 4 && current instanceof Error; depth += 1) {
    if (current.message && !messages.includes(current.message)) {
      messages.push(current.message);
    }
    current = current.cause;
  }
  return messages.filter((message) => message !== "fetch failed").join(" — ") || "Unknown error";
}

async function main() {
  const { positional, flags } = parseArgs(process.argv.slice(2));
  const input = positional[0];

  if (!input) {
    console.error(
      "\nUsage: pnpm add-site https://example.com [--category=code] [--tags=webgl,3d] [--dry]\n",
    );
    process.exit(1);
  }

  const url = normalizeUrl(input);
  const categories = CategoriesSchema.parse(
    JSON.parse(fs.readFileSync(path.join(root, "content", "categories.json"), "utf8")),
  );

  const duplicate = existingUrls().get(new URL(url).hostname.replace(/^www\./, ""));
  if (duplicate && flags.force !== true) {
    console.error(
      `\n${yellow("!")} ${new URL(url).hostname} is already in the directory as "${duplicate}".\n` +
        `  Edit content/sites/${duplicate}.json, or pass --force to add a second entry.\n`,
    );
    process.exit(1);
  }

  console.log(`\n${bold("Handpicked · add site")}  ${dim(url)}\n`);

  let page: PageMeta;
  try {
    page = await fetchPage(url);
  } catch (error) {
    console.error(`${red("✗")} Could not read that page: ${describeError(error)}`);
    console.error("  Some sites block bots. Add it by hand with pnpm new instead.\n");
    process.exit(1);
  }

  const suggestion = deriveSuggestion(page, categories, readVocabulary(), flags);
  const data = suggestion.data;

  // Overrides ---------------------------------------------------------------
  if (typeof flags.name === "string") data.name = flags.name;
  if (typeof flags.tagline === "string") data.tagline = flags.tagline;
  if (typeof flags.description === "string") data.description = flags.description;
  if (typeof flags.category === "string") data.category = flags.category;
  if (typeof flags.accent === "string") data.accent = flags.accent;
  if (typeof flags.note === "string") data.note = flags.note;
  if (flags.featured === true) data.featured = true;
  if (typeof flags.tags === "string") {
    data.tags = flags.tags
      .split(",")
      .map((tag) => slugify(tag.trim()))
      .filter(Boolean);
  }

  // The schema needs 60–320 characters. If the page had nothing usable and no
  // override was given, stop with the page's own copy so a human can rewrite it.
  if (data.description.length < 60) {
    console.error(
      `${red("✗")} Not enough copy on the page to write a description (${data.description.length} characters).`,
    );
    console.error(`  Pass one yourself: --description="Two clear sentences about the site."`);
    console.error(
      `\n  What the page did offer:\n${rows([
        ["title", page.title ?? "—"],
        ["tagline", data.tagline || "—"],
        ["description", data.description || "—"],
      ])}\n`,
    );
    process.exit(1);
  }

  const slug = slugify(typeof flags.slug === "string" ? flags.slug : data.name);
  if (!SLUG_RE.test(slug)) {
    console.error(`${red("✗")} Could not derive a valid slug from "${data.name}". Use --slug.`);
    process.exit(1);
  }

  const target = path.join(sitesDir, `${slug}.json`);
  if (fs.existsSync(target) && flags.force !== true) {
    console.error(`${red("✗")} content/sites/${slug}.json already exists. Use --force to replace.`);
    process.exit(1);
  }

  const parsed = SiteSchema.safeParse(data);
  if (!parsed.success) {
    console.error(`\n${red("✗")} The entry is not valid yet:\n`);
    for (const issue of parsed.error.issues) {
      console.error(`  ${issue.path.map(String).join(".") || "(root)"}: ${issue.message}`);
    }
    console.error(yellow("\n  Override the flagged field, then run the command again.\n"));
    process.exit(1);
  }

  // Preview -----------------------------------------------------------------
  const previewUrl = page.meta["og:image"] ?? page.meta["twitter:image"];
  const absolutePreview = previewUrl ? new URL(previewUrl, page.finalUrl).toString() : undefined;
  let previewReport = "skipped (--no-preview)";
  let previewPath: string | undefined;

  if (flags["no-preview"] !== true) {
    if (!absolutePreview) {
      previewReport = `${yellow("none")} — no og:image, the card will show the monogram`;
      suggestion.needsReview.push("preview");
    } else if (flags.dry === true) {
      previewReport = `${dim("would fetch")} ${absolutePreview}`;
    } else {
      try {
        const downloaded = await downloadPreview(absolutePreview, slug);
        previewPath = downloaded.file;
        previewReport = `${green("✓")} ${downloaded.file} ${dim(`${Math.round(downloaded.bytes / 1024)} KB`)}`;
      } catch (error) {
        previewReport = `${yellow("failed")} — ${error instanceof Error ? error.message : error}`;
        suggestion.needsReview.push("preview");
      }
    }
  }

  // Report ------------------------------------------------------------------
  console.log(
    rows([
      ["name", data.name],
      ["tagline", data.tagline],
      ["description", data.description],
      [
        "category",
        `${data.category} ${dim(`(${categories.find((c) => c.slug === data.category)?.name ?? "?"})`)}`,
      ],
      ["tags", data.tags.map((tag) => `#${tag}`).join(" ")],
      ["accent", data.accent],
      ["url", data.url],
    ]),
  );

  if (suggestion.notes.length > 0) {
    console.log(`\n  ${dim(suggestion.notes.join(" · "))}`);
  }

  console.log(`\n  preview    ${previewReport}`);

  if (flags.dry === true) {
    console.log(`\n${yellow("dry run")} — nothing written. Drop --dry to write the entry.\n`);
    return;
  }

  fs.writeFileSync(target, `${JSON.stringify(parsed.data, null, 2)}\n`, "utf8");
  console.log(`\n  ${green("✓")} content/sites/${slug}.json`);

  if (previewPath) {
    const result = await optimizePreviews({ quiet: true });
    if (result.converted > 0) {
      console.log(`  ${green("✓")} public/previews/${slug}.webp ${dim("(optimised)")}`);
    }
  }

  if (suggestion.needsReview.length > 0) {
    const unique = [...new Set(suggestion.needsReview)];
    console.log(`\n${yellow("!")} Review before committing: ${unique.join(", ")}`);
  }

  console.log(`\n  Next: ${dim("pnpm validate && pnpm dev")} — then open /sites/${slug}\n`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
