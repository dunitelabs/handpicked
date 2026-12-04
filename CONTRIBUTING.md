# Contributing to Handpicked

Thanks for helping the collection get better. This guide covers the two common
contributions: **adding a site** and **changing the code**.

> **Prefer not to use Git?** You do not need a GitHub account to suggest a site —
> use the form at `/submit` on the live site. Everything below is the pull-request
> path, and pull requests are very welcome.

Before you start, please read the [Code of Conduct](CODE_OF_CONDUCT.md).

## Ways to contribute

- Add a site that belongs in the collection.
- Fix a description, tag, category, or typo.
- Add a preview image for a site that does not have one.
- Improve accessibility, performance, or SEO.
- Report a dead link or a site that has changed beyond recognition.

## Add a site

### 1. Check the criteria

A site belongs here if it:

- does something distinctive with the browser,
- respects the visitor's attention (no aggressive pop-ups, autoplay, or paywalls
  that hide the entire experience),
- is still worth visiting after the launch hype has passed,
- is safe to open and not primarily an ad, affiliate funnel, or content farm.

Self-promotion is allowed. Paid placement is not.

### 2. Create the entry

Fork the repository and create a branch:

```bash
git checkout -b add/my-site
```

Then either copy an existing file in `content/sites/` or run:

```bash
pnpm install
pnpm add-site https://example.com
```

`add-site` fetches the page, reads its Open Graph tags, guesses a category and
tags from the existing vocabulary, downloads the OG image into
`public/previews/` (optimised to WebP), and writes `content/sites/<slug>.json`.
Review what it prints; anything can be overridden with `--category`, `--tags`
(quote comma-separated lists so the shell does not split them), `--tagline`,
`--description`, `--accent`, or `--slug`. Use `--dry` to preview without writing.
If the site blocks bots, `pnpm new` asks for the fields instead.

Add `--capture` to take a real 1280×960 screenshot with your local headless
Chrome or Edge instead of the OG image — best for canvas and 3D pages.

### 3. Fill in the fields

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

Rules enforced by `pnpm validate`:

| Field         | Rule                                                                       |
| ------------- | -------------------------------------------------------------------------- |
| `name`        | 2–60 characters                                                            |
| `url`         | valid `https://` URL, unique across the collection                         |
| `tagline`     | 8–90 characters                                                            |
| `description` | 60–320 characters                                                          |
| `note`        | optional, 20–400 characters                                                |
| `category`    | must exist in `content/categories.json`                                    |
| `tags`        | 1–6 unique lowercase kebab-case tags                                       |
| `featured`    | boolean, optional                                                          |
| `addedAt`     | real date in `YYYY-MM-DD`                                                  |
| `accent`      | 6-digit hex color                                                          |
| `preview`     | optional `https://` URL or local `/path`; wins over the slug-matched image |

The file name must match `^[a-z0-9]+(?:-[a-z0-9]+)*$`.

### 4. Check it locally

```bash
pnpm validate
pnpm dev
```

Open the home page (the directory lives there) and `/sites/<slug>`. Confirm the
card, the preview image, the tags, and the detail page all look right.

### 5. Open a pull request

Use the pull request template, link the site, and explain in one or two sentences
why it belongs. Small copy edits are welcome; please do not bundle unrelated
changes into a site PR.

## Add a category

Categories live in `content/categories.json`:

```json
{
  "slug": "design",
  "name": "Design & Craft",
  "description": "Interfaces, portfolios, and studios pushing pixels with intent.",
  "accent": "#ff7a59"
}
```

Adding a category changes navigation and creates a new indexable page. Open an
issue before adding one; the collection intentionally keeps the list short.

## Code contributions

```bash
pnpm install
pnpm dev
pnpm verify   # validate + format check + lint + typecheck + build
```

Guidelines:

- TypeScript is strict. Prefer explicit types at module boundaries.
- Server Components by default. Add `"use client"` only for browser APIs or state.
- Content lives in `content/`; do not hardcode site data in components.
- Keep the design tokens in `src/app/globals.css`; avoid one-off colors.
- Respect `prefers-reduced-motion`.
- Every new page needs metadata, a canonical URL, and a sitemap entry if indexable.
- Run `pnpm format` before committing.

### Commit messages

Short and imperative, for example:

```text
Add Windows 93
Fix The Pudding description
Improve focus states in the gallery
```

## Review process

A maintainer will check the link, read the copy, and confirm the entry fits the
collection. Expect small edits. The goal is a list that stays useful, not a list
that grows fastest.

## Preview images

Previews are added by hand. Drop a 4:3 image named after the site's slug in
`public/previews/` — for example `public/previews/bruno-simon.jpg` — then run
`pnpm previews:optimize`. It crops to 4:3, converts to WebP (quality 80), and
deletes the source. The result is shown automatically on the card and detail page.
A site with no image falls back to an accent-tinted monogram, so a missing preview
never looks broken.

To use another file name or a remote URL, set the `preview` field on the site.
An explicit `preview` always wins over the slug-matched file. Aim for well under
400 KB and only commit images you have the right to use. See
[`public/previews/README.md`](public/previews/README.md).

## Content policy and rights

- Write every description in your own words. Never paste a site's meta description
  or marketing copy.
- Do not add logos or long excerpts. Site names and preview images are used
  referentially, for identification and commentary, and belong to their owners.
- Optimization and advertising never affect listings. Paid placement is refused.
- Removal requests from site owners are always honored; a maintainer acts on them
  promptly. See the [Legal &amp; content policy](README.md#legal-content-policy-and-takedowns).

## License

By contributing, you agree that your contribution is licensed under the MIT
License. Preview images remain the property of the sites they depict.
