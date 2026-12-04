import { z } from "zod";

/** Lowercase, kebab-case slugs used for categories, tags, and file names. */
export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HEX_RE = /^#[0-9a-fA-F]{6}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const slug = z
  .string()
  .min(2)
  .max(40)
  .regex(SLUG_RE, "Use lowercase kebab-case (a-z, 0-9, dashes)");

const httpsUrl = z
  .string()
  .max(300)
  .refine((value) => {
    try {
      return new URL(value).protocol === "https:";
    } catch {
      return false;
    }
  }, "Must be a valid https:// URL");

const previewSource = z
  .string()
  .max(500)
  .refine(
    (value) => value.startsWith("/") || value.startsWith("https://"),
    "Must be a local /path or an https:// URL",
  );

export const CategorySchema = z.object({
  slug,
  name: z.string().min(2).max(60),
  description: z.string().min(10).max(200),
  accent: z.string().regex(HEX_RE, "Use a 6-digit hex color like #ff7a59"),
});

export const CategoriesSchema = z.array(CategorySchema).min(1);

export const SiteSchema = z.object({
  name: z.string().min(2).max(60),
  url: httpsUrl,
  tagline: z.string().min(8).max(90),
  description: z.string().min(60).max(320),
  note: z.string().min(20).max(400).optional(),
  category: slug,
  tags: z
    .array(slug)
    .min(1)
    .max(6)
    .refine((tags) => new Set(tags).size === tags.length, "Tags must be unique"),
  featured: z.boolean().default(false),
  addedAt: z
    .string()
    .regex(DATE_RE, "Use an ISO date like 2026-12-03")
    .refine((value) => !Number.isNaN(Date.parse(`${value}T00:00:00Z`)), "Use a real calendar date"),
  accent: z.string().regex(HEX_RE, "Use a 6-digit hex color like #ffd166"),
  preview: previewSource.optional(),
});

export type Category = z.infer<typeof CategorySchema>;
export type SiteData = z.infer<typeof SiteSchema>;
export type Site = SiteData & { slug: string };
