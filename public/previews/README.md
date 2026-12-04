# Preview images

Previews are added by hand. There is no automatic screenshot service in the
default setup, so a site with no image here simply shows its accent-tinted
monogram — nothing looks broken.

## Naming

Drop an image named after the site's slug and it is picked up automatically, with
no JSON change:

```text
public/previews/bruno-simon.jpg   →   content/sites/bruno-simon.json
```

Supported extensions, checked in this order: `.jpg`, `.jpeg`, `.png`, `.webp`,
`.avif`.

To use a different file name, or a remote image, set the site's `preview` field
explicitly — an explicit value always wins:

```json
{
  "preview": "/previews/bruno-simon-hero.png"
}
```

## Guidelines

- Use a 4:3 image, ideally 1280×960 or larger. The card crops from the top.
- Keep it under ~400 KB; compress it before committing.
- Capture the site at a desktop viewport, not a phone.
- Do not commit screenshots you do not have the right to use.

## Automatic screenshots (optional)

If you would rather fall back to a live screenshot service for sites without an
image, set `PREVIEW_REMOTE_FALLBACK=true` in your environment. It is off by
default because the free services return placeholders for JavaScript-heavy sites.
