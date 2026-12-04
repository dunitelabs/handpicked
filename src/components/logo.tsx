import Link from "next/link";

import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="Handpicked — home"
      className={cn("group inline-flex items-center gap-2.5", className)}
    >
      <span className="grid h-8 w-8 place-items-center rounded-[10px] border border-line bg-surface transition-colors duration-200 group-hover:border-lime/60 group-hover:bg-surface-2">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="h-[15px] w-[15px] text-lime transition-transform duration-500 group-hover:rotate-90"
        >
          <path
            d="M12 2c.55 4.7 2.3 7.45 8 8-5.7.55-7.45 3.3-8 8-.55-4.7-2.3-7.45-8-8 5.7-.55 7.45-3.3 8-8Z"
            fill="currentColor"
          />
        </svg>
      </span>
      <span className="text-[15px] font-semibold tracking-tight text-paper">
        Hand<span className="text-muted">picked</span>
      </span>
    </Link>
  );
}
