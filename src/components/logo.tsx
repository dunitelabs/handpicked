import Link from "next/link";

import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="Handpicked — home"
      className={cn("group inline-flex items-center gap-2", className)}
    >
      <span className="grid h-7 w-7 place-items-center rounded-[6px] bg-accent text-on-accent transition-colors duration-200 group-hover:bg-accent-soft">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-[15px] w-[15px]">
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
