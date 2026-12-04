"use client";

import { useState } from "react";

import { CheckIcon, ShareIcon } from "@/components/icons";

export function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    const url = window.location.href;

    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // User dismissed the share sheet or the clipboard was unavailable.
    }
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2.5 text-sm font-medium text-muted transition-colors hover:border-[#444a57] hover:text-paper"
      aria-label={`Share ${title}`}
    >
      {copied ? <CheckIcon className="h-4 w-4 text-lime" /> : <ShareIcon className="h-4 w-4" />}
      {copied ? "Link copied" : "Share"}
    </button>
  );
}
