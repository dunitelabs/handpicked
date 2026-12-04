/**
 * Advertising configuration.
 *
 * Ads are opt-in: with no `NEXT_PUBLIC_ADSENSE_CLIENT` set, no ad network
 * script is loaded, no ad markup is rendered in production, and the consent
 * banner only mentions analytics. Set the environment variables below to turn
 * real ads on.
 *
 * The same private-by-default contract applies either way: advertising is only
 * requested after the visitor grants consent (see `src/components/consent.tsx`).
 */

const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim() ?? "";

/** Slot id for the default responsive ad unit. Optional for Auto ads. */
const defaultSlot = process.env.NEXT_PUBLIC_ADSENSE_SLOT?.trim() ?? "";

export const adsConfig = {
  /** AdSense publisher id, e.g. "ca-pub-1234567890123456". */
  client,
  /** True when a publisher id is configured. */
  enabled: client.length > 0,
  /** Default `<ins>` slot id; empty strings rely on Auto ads. */
  defaultSlot,
  /**
   * When true, labeled placeholders are shown in production too. Handy while
   * wiring up a layout before the ad account is approved.
   */
  showPlaceholders: process.env.NEXT_PUBLIC_ADS_PLACEHOLDER === "true",
} as const;

export type AdsConfig = typeof adsConfig;
