import { adsConfig } from "@/lib/ads";

/**
 * /ads.txt — declares who is authorized to sell this site's ad inventory.
 * https://iabtechlab.com/ads-txt/
 *
 * With NEXT_PUBLIC_ADSENSE_CLIENT set, this publishes the matching Google
 * seller record. Without it, the file is a harmless placeholder.
 */
export function GET() {
  const lines = ["# ads.txt for Handpicked", "# https://iabtechlab.com/ads-txt/", ""];

  if (adsConfig.enabled) {
    const publisherId = adsConfig.client.replace(/^ca-/, "");
    lines.push(`google.com, ${publisherId}, DIRECT, f08c47fec0942fa0`);
  } else {
    lines.push("# Set NEXT_PUBLIC_ADSENSE_CLIENT to publish your seller record.");
    lines.push("# google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0");
  }

  return new Response(`${lines.join("\n")}\n`, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=3600",
    },
  });
}
