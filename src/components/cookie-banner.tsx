"use client";

import Link from "next/link";
import { useState } from "react";

import { useConsent } from "@/components/consent";
import type { ConsentCategories } from "@/components/consent";
import { cn } from "@/lib/utils";

function Switch({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  description: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-paper">{label}</p>
        <p className="mt-1 text-xs leading-relaxed text-muted">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors",
          checked ? "border-accent bg-accent/90" : "border-line bg-surface",
        )}
      >
        <span
          className={cn(
            "h-4 w-4 rounded-full bg-ink transition-transform",
            checked ? "translate-x-6" : "translate-x-1",
          )}
        />
      </button>
    </div>
  );
}

export function CookieBanner() {
  const { ready, consent, acceptAll, rejectNonEssential, save, preferencesOpen, closePreferences } =
    useConsent();

  const [customize, setCustomize] = useState(false);
  const [draft, setDraft] = useState<ConsentCategories | null>(null);

  const open = ready && (preferencesOpen || !consent);
  const current: ConsentCategories = draft ?? {
    analytics: consent?.analytics ?? false,
    advertising: consent?.advertising ?? false,
  };

  function startCustomize() {
    setDraft({
      analytics: consent?.analytics ?? false,
      advertising: consent?.advertising ?? false,
    });
    setCustomize(true);
  }

  function stopCustomize() {
    setCustomize(false);
    setDraft(null);
  }

  if (!open) {
    return null;
  }

  return (
    <section role="region" aria-label="Cookie and privacy choices" className="cookie-banner">
      <div className="container-page flex flex-col gap-4 py-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-[10px] tracking-[0.18em] text-accent uppercase">
              Your privacy
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              This site is free to read. We use optional cookies and similar technology to show ads
              and to understand which sites people find useful. Nothing non-essential runs until you
              choose. Read the{" "}
              <Link href="/privacy" className="text-accent underline underline-offset-2">
                Privacy &amp; Cookie Policy
              </Link>
              .
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 lg:justify-end">
            <button type="button" onClick={rejectNonEssential} className="btn-ghost">
              Reject non-essential
            </button>
            <button type="button" onClick={acceptAll} className="btn-primary">
              Accept all
            </button>
          </div>
        </div>

        <div>
          <button
            type="button"
            onClick={() => (customize ? stopCustomize() : startCustomize())}
            aria-expanded={customize}
            className="text-xs font-medium text-muted underline underline-offset-2 transition-colors hover:text-paper"
          >
            {customize ? "Hide options" : "Customize"}
          </button>
        </div>

        {customize ? (
          <div className="flex flex-col gap-5 rounded-2xl border border-line bg-surface/70 p-5">
            <div className="flex items-start justify-between gap-4 border-b border-line/70 pb-5">
              <div>
                <p className="text-sm font-medium text-paper">Strictly necessary</p>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Required for the site to work — remembering this choice, for example. These cannot
                  be turned off.
                </p>
              </div>
              <span className="mt-0.5 rounded-full border border-line px-2.5 py-1 font-mono text-[10px] text-muted">
                Always on
              </span>
            </div>

            <Switch
              checked={current.analytics}
              onChange={(value) => setDraft({ ...current, analytics: value })}
              label="Analytics"
              description="Helps us see which sites and pages are popular, in aggregate. No cross-site tracking."
            />

            <Switch
              checked={current.advertising}
              onChange={(value) => setDraft({ ...current, advertising: value })}
              label="Advertising"
              description="Lets our ad partners show ads, which keeps the collection free. May use cookies to limit repetition and measure performance."
            />

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  save(current);
                  stopCustomize();
                }}
                className="btn-primary"
              >
                Save choices
              </button>
              {consent ? (
                <button
                  type="button"
                  onClick={() => {
                    stopCustomize();
                    closePreferences();
                  }}
                  className="btn-ghost"
                >
                  Cancel
                </button>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
