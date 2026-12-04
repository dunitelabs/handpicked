"use client";

import { useEffect, useRef } from "react";

import { useConsent } from "@/components/consent";
import { adsConfig } from "@/lib/ads";
import { cn } from "@/lib/utils";

type AdSlotProps = {
  /** AdSense slot id. Falls back to NEXT_PUBLIC_ADSENSE_SLOT. */
  slot?: string;
  /** AdSense format, e.g. "auto", "fluid", "horizontal". */
  format?: string;
  className?: string;
  /** Accessible label for the region. */
  label?: string;
};

/**
 * A responsive ad unit.
 *
 * Rendered only after the visitor grants advertising consent, so no ad markup
 * or network request exists before that point. When no publisher id is
 * configured, a labeled placeholder is shown outside production (or when
 * NEXT_PUBLIC_ADS_PLACEHOLDER=true) so placements stay visible while building.
 */
export function AdSlot({ slot, format = "auto", className, label = "Advertisement" }: AdSlotProps) {
  const { ready, consent } = useConsent();
  const granted = Boolean(consent?.advertising);
  const pushed = useRef(false);

  useEffect(() => {
    if (!adsConfig.enabled || !ready || !granted || pushed.current) {
      return;
    }
    // Pushing before the network script loads is expected: adsbygoogle.js drains
    // this queue when it arrives. The guard keeps it to one push per mount.
    try {
      const target = window as typeof window & { adsbygoogle?: unknown[] };
      target.adsbygoogle = target.adsbygoogle || [];
      target.adsbygoogle.push({});
      pushed.current = true;
    } catch {
      // Ignore; the unit will fill once the script is available.
    }
  }, [ready, granted]);

  if (adsConfig.enabled) {
    if (!ready || !granted) {
      return null;
    }

    return (
      <aside className={cn("ad-slot", className)} aria-label={label} data-ad-unit>
        <span className="ad-slot-label">{label}</span>
        <ins
          className="adsbygoogle"
          style={{ display: "block" }}
          data-ad-client={adsConfig.client}
          data-ad-slot={slot ?? adsConfig.defaultSlot}
          data-ad-format={format}
          data-full-width-responsive="true"
        />
      </aside>
    );
  }

  const showPlaceholder = adsConfig.showPlaceholders || process.env.NODE_ENV !== "production";

  if (!showPlaceholder) {
    return null;
  }

  return (
    <aside
      className={cn("ad-slot ad-slot-placeholder", className)}
      aria-label={`${label} (placeholder)`}
    >
      <span className="ad-slot-label">{label}</span>
      <p className="text-sm text-muted">
        Ad slot reserved. Set <code>NEXT_PUBLIC_ADSENSE_CLIENT</code> to serve real ads here.
      </p>
    </aside>
  );
}
