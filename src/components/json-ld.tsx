/**
 * Renders a JSON-LD block. The payload is escaped so a "<" in any string
 * cannot break out of the script tag (see the Next.js JSON-LD guide).
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      // The payload is escaped below, so no user string can break out of the tag.
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
