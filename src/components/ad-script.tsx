"use client";

import Script from "next/script";
import { useEffect } from "react";

import { useConsent } from "@/components/consent";
import { adsConfig } from "@/lib/ads";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/** Boots Google Consent Mode v2 with everything denied by default. */
function ensureConsentMode() {
  if (typeof window === "undefined" || window.gtag) {
    return;
  }
  const dataLayer = (window.dataLayer = window.dataLayer || []);
  const gtag = (...args: unknown[]) => {
    dataLayer.push(args);
  };
  window.gtag = gtag;
  gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
    wait_for_update: 500,
  });
  gtag("set", "ads_data_redaction", true);
}

/**
 * Loads the ad network script, and only after the visitor opts in. Consent Mode
 * stays "denied" until then, so no advertising cookies are read or written
 * before consent.
 */
export function AdScript() {
  const { ready, consent } = useConsent();

  useEffect(() => {
    if (adsConfig.enabled) {
      ensureConsentMode();
    }
  }, []);

  useEffect(() => {
    if (!adsConfig.enabled || !ready || !consent || !window.gtag) {
      return;
    }
    window.gtag("consent", "update", {
      ad_storage: consent.advertising ? "granted" : "denied",
      ad_user_data: consent.advertising ? "granted" : "denied",
      ad_personalization: consent.advertising ? "granted" : "denied",
      analytics_storage: consent.analytics ? "granted" : "denied",
    });
  }, [ready, consent]);

  if (!adsConfig.enabled || !ready || !consent?.advertising) {
    return null;
  }

  return (
    <Script
      id="adsense"
      async
      strategy="afterInteractive"
      crossOrigin="anonymous"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsConfig.client}`}
    />
  );
}
