"use client";

import { useConsent } from "@/components/consent";

/** Reopens the consent banner so visitors can change their choice any time. */
export function CookiePreferencesButton({ className }: { className?: string }) {
  const { openPreferences } = useConsent();

  return (
    <button type="button" onClick={openPreferences} className={className}>
      Cookie preferences
    </button>
  );
}
