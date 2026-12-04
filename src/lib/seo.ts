import type { Metadata } from "next";

import { siteConfig } from "./config";

type PageMetadataInput = {
  title: string;
  description: string;
  path: string;
  openGraphType?: "website" | "article";
  publishedTime?: string;
};

/** Builds consistent, canonical metadata for a page. */
export function pageMetadata({
  title,
  description,
  path,
  openGraphType = "website",
  publishedTime,
}: PageMetadataInput): Metadata {
  const url = `${siteConfig.url}${path}`;

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: openGraphType,
      url,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      title,
      description,
      ...(publishedTime ? { publishedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}
