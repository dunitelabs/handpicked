<div align="center">

# Handpicked

**A curated, open-source gallery of the internet's best sites.**

Hand-picked previews · short descriptions · one JSON file per entry

![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-087ea4?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![MIT license](https://img.shields.io/badge/license-MIT-d8ff4f)
![PRs welcome](https://img.shields.io/badge/PRs-welcome-d8ff4f)

[Browse the collection](https://handpicked.dunitelabs.com) · [Contribute a site](CONTRIBUTING.md) · [Submit a site](https://handpicked.dunitelabs.com/submit)

</div>

---

## What is this?

Handpicked is a curated directory of websites that are worth your attention:
playable portfolios, data essays, live radio globes, shader playgrounds, and other
things that make the browser feel bigger.

Every entry gets a preview image, a short description, a category, and a set of
tags. The whole collection is stored as JSON in this repository, which means it is
reviewable, versioned, and open to anyone with a pull request.

There are no affiliate links, no sponsored placements, and no algorithmic feed. The
directory is supported by clearly labeled advertising, and both advertising and
analytics are opt-in: nothing non-essential loads until a visitor consents.

## Features

- **Static-first and fast.** Every site, category, and tag page is pre-rendered with
  `generateStaticParams`. The only client-side JavaScript is search, filtering, and
  the preview fallback chain.
- **SEO built in, not bolted on.** Canonical URLs, per-page Open Graph metadata,
  generated OG images, JSON-LD, `sitemap.xml`, `robots.txt`, RSS, and a PWA manifest.
- **Hand-picked previews with graceful fallback.** Drop an image in
  `public/previews/` and it is matched by slug; a site without one shows an
  accent-tinted monogram instead of a broken image.
- **One file per site.** Contributor pull requests never conflict over a shared
  `data.ts` file. A Zod schema validates every entry in CI.
- **Privacy-first by default.** A small, dependency-free consent banner gates
  analytics and advertising. Nothing non-essential runs until the visitor opts
  in, and the choice can be changed any time from the footer.
- **Legal pages included.** Ready-made `/legal`, `/privacy`, and `/terms` routes,
  plus a removal-request issue template, so a directory of other people's sites
  has a clear content policy and takedown path.
- **Contributor tooling.** `pnpm new` scaffolds an entry, `pnpm validate` checks it,
  and `pnpm check:links` audits outbound links.
- **Self-hosted fonts.** Geist and Instrument Serif ship with the site. No runtime
  request to Google Fonts, no layout shift from a third-party font loader.
- **Accessible by default.** Skip link, semantic landmarks, visible focus states,
  reduced-motion support, and descriptive link labels.

## Stack

| Layer      | Choice                                               |
| ---------- | ---------------------------------------------------- |
| Framework  | Next.js 16 (App Router, Cache Components, Turbopack) |
| UI         | React 19, TypeScript, Tailwind CSS v4                |
| Content    | JSON files validated with Zod                        |
| Fonts      | `geist` (self-hosted) + Instrument Serif (local)     |
| Validation | Zod, ESLint, Prettier, `tsc`, GitHub Actions         |
| Deployment | Vercel, Netlify, or any Node host                    |

## Quick start

Requires **Node.js 22+** and **pnpm 11+**.

```bash
git clone https://github.com/dunitelabs/handpicked.git
cd handpicked
pnpm install
cp .env.example .env.local   # then set your URLs
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project structure

```text
.
├─ content/
│  ├─ categories.json          # the eight categories and their accent colors
│  └─ sites/
│     ├─ bruno-simon.json      # one file per site; the file name is the slug
│     └─ …
├─ public/
│  └─ previews/                # WebP previews, named by site slug
├─ scripts/
│  ├─ validate-content.ts      # pnpm validate
│  ├─ new-site.ts              # pnpm new
│  └─ check-links.ts           # pnpm check:links
├─ src/
│  ├─ app/
│  │  ├─ page.tsx              # home: hero, featured, categories, latest
│  │  ├─ sites/page.tsx        # searchable, filterable collection
│  │  ├─ sites/[slug]/         # detail page + generated OG image
│  │  ├─ categories/[category]/
│  │  ├─ tags/[tag]/           # noindex, but useful for navigation
│  │  ├─ about/ contribute/ submit/ # editorial pages + submission form
│  │  ├─ legal/ privacy/ terms/ # policies, content policy, terms of use
│  │  ├─ opengraph-image.tsx   # default social image
│  │  ├─ sitemap.ts robots.ts manifest.ts
│  │  ├─ ads.txt/route.ts      # authorized ad sellers (from env)
│  │  └─ feed.xml/route.ts     # RSS 2.0
│  ├─ components/              # cards, gallery, header, footer, consent, ad slot
│  └─ lib/
│     ├─ schema.ts             # Zod schemas and types
│     ├─ sites.ts              # server-only content loader
│     ├─ seo.ts                # canonical metadata helper
│     ├─ config.ts             # branding, site URLs, legal details
│     ├─ ads.ts                # advertising configuration
│     └─ utils.ts              # formatting, preview sources, XML escaping
└─ .github/                    # CI, PR template, issue form
```

## Add a site

Anyone can suggest a site from the live page at
[`/submit`](https://handpicked.dunitelabs.com/submit). The form posts JSON validated
with the same Zod schema as the content files, then delivers it to the destination
you configure under [Configuration](#configuration) (see `src/lib/submission.ts`).
No account, no install — just a form, with a raw-JSON mode for people who would
rather paste the object.

To add a site to the repository directly:

1. Run `pnpm add-site https://example.com` — it reads the page's Open Graph and
   meta tags, guesses a category and tags from the existing vocabulary, pulls the
   OG image into `public/previews/`, optimises it, and writes the JSON.
2. Review the report it prints. Any field can be overridden inline:
   `pnpm add-site https://example.com --category=code --tags="webgl,3d" --tagline="…"`.
3. Run `pnpm validate` and `pnpm dev`.
4. Open a pull request.

Pass `--capture` to take a real 1280×960 screenshot with the local headless
Chrome or Edge instead of using the site's OG image — much better for canvas and
3D pages. To import several sites at once, put them in a JSON array (URL strings,
or objects with the same override fields) and run
`pnpm add-site --from batch.json --capture`.

If a site blocks bots or has no usable copy, `pnpm new` walks you through the same
fields by hand.

```json
{
  "name": "Bruno Simon",
  "url": "https://bruno-simon.com/",
  "tagline": "A portfolio you can drive.",
  "description": "Bruno Simon's portfolio drops you into a tiny 3D world where you steer a toy car across hills, ramps, and playful obstacles. It remains one of the most ambitious WebGL sites ever built.",
  "note": "Turn the sound on and take the scenic route.",
  "category": "design",
  "tags": ["3d", "webgl", "portfolio"],
  "featured": false,
  "addedAt": "2026-12-03",
  "accent": "#ffd166"
}
```

| Field         | Required | Notes                                                                              |
| ------------- | :------: | ---------------------------------------------------------------------------------- |
| `name`        |   Yes    | 2–60 characters.                                                                   |
| `url`         |   Yes    | Must be `https://`.                                                                |
| `tagline`     |   Yes    | 8–90 characters, one line.                                                         |
| `description` |   Yes    | 60–320 characters, two clear sentences.                                            |
| `note`        |    No    | 20–400 characters. A curator's tip, not a second description.                      |
| `category`    |   Yes    | A slug from `content/categories.json`.                                             |
| `tags`        |   Yes    | 1–6 lowercase kebab-case tags, no duplicates.                                      |
| `featured`    |    No    | Boolean, defaults to `false`.                                                      |
| `addedAt`     |   Yes    | ISO date (`YYYY-MM-DD`).                                                           |
| `accent`      |   Yes    | 6-digit hex color used for the card glow and fallback.                             |
| `preview`     |    No    | Local `/previews/site.jpg` or an `https://` URL; overrides the slug-matched image. |

The JSON file name becomes the URL slug, so `the-pudding.json` is served at
`/sites/the-pudding`.

## Scripts

| Command                  | What it does                                                  |
| ------------------------ | ------------------------------------------------------------- |
| `pnpm dev`               | Start the dev server with Turbopack.                          |
| `pnpm build`             | Production build (all content pages pre-rendered).            |
| `pnpm start`             | Serve the production build.                                   |
| `pnpm validate`          | Validate categories and every site JSON file with Zod.        |
| `pnpm new`               | Interactively scaffold a new site JSON file.                  |
| `pnpm add-site <url>`    | Import a site (or a `--from` batch); `--capture` screenshots. |
| `pnpm check:links`       | Check outbound links; fails only on 404/410.                  |
| `pnpm previews:optimize` | Convert preview images to compressed WebP.                    |
| `pnpm lint`              | Run ESLint.                                                   |
| `pnpm typecheck`         | Run `tsc --noEmit`.                                           |
| `pnpm format`            | Format with Prettier + Tailwind class sorting.                |
| `pnpm format:check`      | Verify formatting without writing.                            |
| `pnpm verify`            | Validate, format-check, lint, typecheck, and build.           |

## How previews work

Previews are added by hand. Drop an image at `public/previews/<slug>.webp` and the
loader matches it to `content/sites/<slug>.json` automatically — no JSON change
needed. Supported extensions are `.webp` (preferred), `.avif`, `.jpg`, `.jpeg`, and
`.png`.

Run `pnpm previews:optimize` after adding an image: it crops to 4:3, converts to
WebP at quality 80, and deletes the source — usually about 40% smaller than the
equivalent JPEG with no visible difference.

Most of the time you do not need to do any of that by hand:
`pnpm add-site <url> --capture` drives the local headless Chrome or Edge over the
DevTools protocol, grabs a 1280×960 frame after the page has painted, and runs it
through the same optimiser. It is the right choice for canvas, WebGL and 3D pages,
which never produce a usable Open Graph image.

An explicit `preview` field on a site always wins, so you can point at a
differently named file or a remote `https://` URL. When a site has no preview, the
card shows a typographic monogram tinted with the site's `accent` color instead of
a broken image.

If you would rather fall back to a live screenshot service for sites without an
image, set `PREVIEW_REMOTE_FALLBACK=true`. It is off by default because the free
services return placeholders for JavaScript-heavy sites.
See [`public/previews/README.md`](public/previews/README.md).

## SEO notes

- All collection pages are statically generated; filters run on top of already
  rendered content, so crawlers see the full list.
- Each page has a canonical URL and Open Graph/Twitter metadata.
- OG images are generated at build time with `next/og` (home and every site page).
- Structured data: `WebSite` + `ItemList` on the home page, `CollectionPage` +
  `BreadcrumbList` on categories, `WebSite` + `BreadcrumbList` on site pages,
  `AboutPage` on the about page.
- `sitemap.xml` includes every indexable route. Tag pages are intentionally
  `noindex, follow` to avoid thin content while keeping internal links useful.
- `feed.xml` is a valid RSS 2.0 feed of the latest additions.
- Third-party scripts (ads, analytics) are gated behind explicit consent and only
  load after a visitor opts in.

## Configuration

| What                                 | Where                                     |
| ------------------------------------ | ----------------------------------------- |
| Site name, tagline, URLs             | `src/lib/config.ts`                       |
| Legal operator, emails, jurisdiction | `src/lib/config.ts` (or `.env.local`)     |
| Colors, fonts, animations            | `src/app/globals.css` (`@theme` tokens)   |
| Categories and accents               | `content/categories.json`                 |
| Header/footer navigation             | `src/lib/config.ts`                       |
| Advertising                          | `src/lib/ads.ts` (or `.env.local`)        |
| Site submissions                     | `src/lib/submission.ts` (or `.env.local`) |
| Preview images                       | `public/previews/` (named by site slug)   |
| Preview fallback                     | `.env.local` (`PREVIEW_REMOTE_FALLBACK`)  |
| Site URL and repo URL                | `.env.local`                              |

Set these before deploying:

```bash
NEXT_PUBLIC_SITE_URL=https://handpicked.dunitelabs.com
NEXT_PUBLIC_REPO_URL=https://github.com/dunitelabs/handpicked

# Legal details (shown on /legal, /privacy, /terms)
NEXT_PUBLIC_LEGAL_OPERATOR="Dunite Labs"
NEXT_PUBLIC_CONTACT_EMAIL=hello@dunitelabs.com
NEXT_PUBLIC_PRIVACY_EMAIL=privacy@dunitelabs.com
NEXT_PUBLIC_LEGAL_JURISDICTION="Your country or state"

# Advertising (optional)
NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-0000000000000000
NEXT_PUBLIC_ADSENSE_SLOT=0000000000

# Site submissions (server-only; do NOT prefix with NEXT_PUBLIC_)
# Set ONE destination — a webhook, or Resend email.
SUBMISSION_WEBHOOK_URL=
RESEND_API_KEY=
SUBMISSION_EMAIL=

# Preview images (optional; manual previews are the default)
# PREVIEW_REMOTE_FALLBACK=true
```

`NEXT_PUBLIC_SITE_URL` powers canonical URLs, Open Graph URLs, the sitemap, and
RSS links. `NEXT_PUBLIC_REPO_URL` powers every "Contribute", "View source", and
removal link. See [`.env.example`](.env.example) for the full list.

## Advertising

Ads are optional and off by default. With no `NEXT_PUBLIC_ADSENSE_CLIENT`, the app
loads no ad scripts and renders nothing in production (a labeled placeholder shows
during development so you can see the layout).

When a publisher id is set:

- `src/components/ad-script.tsx` loads the network script **only after** a visitor
  grants advertising consent, and boots Google Consent Mode v2 with everything
  denied by default.
- `src/components/ad-slot.tsx` renders responsive, clearly labeled units. They are
  placed on the home page, the collection, and each site page.
- `/ads.txt` publishes your authorized-seller record for the configured publisher.

Ads never influence which sites are listed or how they are described.

## Legal, content policy, and takedowns

A directory built from other people's websites needs clear rules, so they ship
with the project:

- **`/legal`** — content and copyright policy: preview images and names are used
  referentially, there is no affiliation or endorsement, and removal is always
  available.
- **`/privacy`** — a Privacy & Cookie Policy covering server logs, consent,
  advertising partners (Google/AdSense and the DoubleClick cookie), GDPR and
  CCPA/CPRA rights, and how to opt out.
- **`/terms`** — Terms of Use covering acceptable use, intellectual property,
  third-party links, advertising, contributions, disclaimers, and liability.
- **Removal requests** — the [`removal-request.yml`](.github/ISSUE_TEMPLATE/removal-request.yml)
  issue form gives site owners a fast, free path to have a listing changed or
  removed.

Before launch, set the operator, contact emails, and jurisdiction (see
Configuration above). They currently fall back to generic defaults in
`src/lib/config.ts`; the repository links in `.github/ISSUE_TEMPLATE/config.yml`
already point at `github.com/dunitelabs/handpicked`.

> The policy pages are a solid, good-faith starting point, not legal advice. If you
> are in the EU, check whether you also need an Impressum, and have the pages
> reviewed for your jurisdiction before relying on them.

## Deployment

### Vercel

1. Import the repository.
2. Add `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_REPO_URL` in Project Settings →
   Environment Variables.
3. Deploy. Build command: `pnpm build`.

### Netlify

Use the official Next.js runtime, set the same environment variables, and let
Netlify run `pnpm build`.

### Any Node host

```bash
pnpm install --frozen-lockfile
pnpm build
pnpm start
```

Content is read at build time, so a new site means a new deployment. The included
GitHub Action validates every pull request before it can merge.

## Contributing

Contributions are welcome — sites, copy edits, accessibility fixes, and tooling.
Read [CONTRIBUTING.md](CONTRIBUTING.md) first, then open a pull request. Prefer not
to use GitHub? Suggest a site through the form at `/submit`.

By participating you agree to the [Code of Conduct](CODE_OF_CONDUCT.md).

## License

[MIT](LICENSE) © 2026 Dunite Labs.

Preview images and site names belong to their respective owners and are used here
for identification and commentary. If you own a site listed here and want it
removed or changed, open a [removal request](.github/ISSUE_TEMPLATE/removal-request.yml), email
[hello@dunitelabs.com](mailto:hello@dunitelabs.com), or use the contact details on
`/legal` — it will be handled promptly and free of charge.
