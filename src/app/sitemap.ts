import type { MetadataRoute } from "next";

import { legalConfig, siteConfig } from "@/lib/config";
import { getCategories, getLatestSiteDate, getSites } from "@/lib/sites";

export default function sitemap(): MetadataRoute.Sitemap {
  const latest = getLatestSiteDate();
  const sites = getSites();
  const categories = getCategories();

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: `${siteConfig.url}/`,
      lastModified: siteConfig.updatedAt,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteConfig.url}/sites`,
      lastModified: latest,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${siteConfig.url}/categories`,
      lastModified: siteConfig.updatedAt,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${siteConfig.url}/about`,
      lastModified: siteConfig.updatedAt,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${siteConfig.url}/contribute`,
      lastModified: siteConfig.updatedAt,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${siteConfig.url}/submit`,
      lastModified: siteConfig.updatedAt,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${siteConfig.url}/legal`,
      lastModified: legalConfig.updated,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${siteConfig.url}/privacy`,
      lastModified: legalConfig.updated,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${siteConfig.url}/terms`,
      lastModified: legalConfig.updated,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  return [
    ...staticEntries,
    ...categories.map((category) => ({
      url: `${siteConfig.url}/categories/${category.slug}`,
      lastModified: siteConfig.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    ...sites.map((site) => ({
      url: `${siteConfig.url}/sites/${site.slug}`,
      lastModified: site.addedAt,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
