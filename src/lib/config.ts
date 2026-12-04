const rawUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://handpicked.dunitelabs.com";
const rawRepo = process.env.NEXT_PUBLIC_REPO_URL ?? "https://github.com/dunitelabs/handpicked";

function trimSlash(value: string) {
  return value.replace(/\/+$/, "");
}

/**
 * Central place for branding, URLs, and social metadata.
 * Set NEXT_PUBLIC_SITE_URL and NEXT_PUBLIC_REPO_URL in your environment
 * before deploying so canonical URLs, the sitemap, and repository links are correct.
 */
export const siteConfig = {
  name: "Handpicked",
  author: "Handpicked contributors",
  tagline: "A curated gallery of the internet's best sites.",
  description:
    "Handpicked is a hand-curated directory of remarkable websites. Every entry gets a live screenshot, a short description, and a category — and you can suggest the next one in a couple of minutes.",
  url: trimSlash(rawUrl),
  repo: trimSlash(rawRepo),
  /** Used for deterministic sitemap dates under Cache Components. */
  updatedAt: "2026-12-03",
  launchYear: 2026,
  locale: "en_US",
} as const;

export const navLinks = [
  { href: "/sites", label: "All sites" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About" },
] as const;

/**
 * Legal and compliance details shown on /legal, /privacy, and /terms.
 * Everything here is safe to leave generic, but a real launch should set the
 * contact email and jurisdiction — and ideally have the policies reviewed.
 */
export const legalConfig = {
  /** Who operates the site. Shown as the data controller / site operator. */
  operator: process.env.NEXT_PUBLIC_LEGAL_OPERATOR?.trim() || "the Handpicked maintainers",
  /** General contact address. */
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "hello@dunitelabs.com",
  /** Where privacy requests (access, deletion, opt-out) should be sent. */
  privacyEmail: process.env.NEXT_PUBLIC_PRIVACY_EMAIL?.trim() || "privacy@dunitelabs.com",
  /** Governing law for the terms. Set this to your country or state. */
  jurisdiction:
    process.env.NEXT_PUBLIC_LEGAL_JURISDICTION?.trim() || "the operator's country of residence",
  /** Deterministic date shown as "last updated" on the policy pages. */
  updated: "2026-12-03",
  /** Minimum age for using the site. */
  minimumAge: 13,
} as const;

/** Where takedown and removal requests are received. */
export const removalChannel = `mailto:${legalConfig.contactEmail}?subject=Listing%20removal%20request`;
