# Custom previews

By default, cards use a live screenshot service, with a typographic fallback if a
site blocks automated browsers.

If a screenshot is consistently wrong or a site blocks capture, add an image here
and point the site's `preview` field at it:

```json
{
  "preview": "/previews/the-pudding.jpg"
}
```

Guidelines:

- Use a 4:3 image, ideally 1280×960 or larger.
- Keep it under ~400 KB; compress it before committing.
- Capture the site at a desktop viewport, not a phone.
- Do not commit screenshots you do not have the right to use.