# Preview images

Previews are added by hand. There is no automatic screenshot service in the
default setup, so a site with no image here simply shows its accent-tinted
monogram — nothing looks broken.

## Naming

Drop an image named after the site's slug and it is picked up automatically, with
no JSON change:

```text
public/previews/bruno-simon.webp   →   content/sites/bruno-simon.json
```

Supported extensions, checked in this order: `.webp`, `.avif`, `.jpg`, `.jpeg`,
`.png`. WebP is preferred — it is smaller and is what the optimizer produces.

To use a different file name, or a remote image, set the site's `preview` field
explicitly — an explicit value always wins:

```json
{
  "preview": "/previews/bruno-simon-hero.png"
}
```

## Compress before committing

Add an image in any format, then run:

```bash
pnpm previews:optimize
```

It resizes to a 4:3 1280×960 crop (top-anchored, matching the cards), converts to
WebP at quality 80 with maximum encoder effort, and deletes the source file. That
is typically around 40% smaller than an equivalent JPEG with no visible
difference (SSIM 0.98–0.99).

## Guidelines

- Use a 4:3 image, ideally 1280×960 or larger. The card crops from the top.
- Run `pnpm previews:optimize` before committing; aim for well under 400 KB.
- Capture the site at a desktop viewport, not a phone.
- Do not commit screenshots you do not have the right to use.

## Automatic screenshots (optional)

If you would rather fall back to a live screenshot service for sites without an
image, set `PREVIEW_REMOTE_FALLBACK=true` in your environment. It is off by
default because the free services return placeholders for JavaScript-heavy sites.
