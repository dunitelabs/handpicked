import Link from "next/link";

import { cn } from "@/lib/utils";

export const legalPages = [
  { href: "/legal", label: "Overview" },
  { href: "/privacy", label: "Privacy & cookies" },
  { href: "/terms", label: "Terms of use" },
] as const;

export function LegalNav({ current }: { current: string }) {
  return (
    <nav aria-label="Legal" className="flex flex-wrap gap-2">
      {legalPages.map((page) => {
        const active = page.href === current;
        return (
          <Link
            key={page.href}
            href={page.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "rounded-full border px-3.5 py-1.5 font-mono text-[11px] tracking-wide transition-colors",
              active
                ? "border-accent bg-accent/10 text-accent"
                : "border-line text-muted hover:border-line-strong hover:text-paper",
            )}
          >
            {page.label}
          </Link>
        );
      })}
    </nav>
  );
}
