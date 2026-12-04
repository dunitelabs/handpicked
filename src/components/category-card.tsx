import Link from "next/link";
import type { CSSProperties } from "react";

import { ArrowRightIcon } from "@/components/icons";
import type { Category } from "@/lib/schema";

export function CategoryCard({ category, count }: { category: Category; count: number }) {
  return (
    <Link
      href={`/categories/${category.slug}`}
      className="category-card group flex flex-col gap-5 p-5"
      style={{ "--accent": category.accent } as CSSProperties}
    >
      <div className="flex items-center justify-between">
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ background: category.accent }}
          aria-hidden="true"
        />
        <span className="font-mono text-[11px] text-muted">
          {count} {count === 1 ? "site" : "sites"}
        </span>
      </div>

      <div>
        <h3 className="text-base font-semibold tracking-tight text-paper transition-colors duration-200 group-hover:text-accent">
          {category.name}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">{category.description}</p>
      </div>

      <span className="mt-auto inline-flex items-center gap-1 text-xs font-medium text-muted transition-colors duration-200 group-hover:text-accent">
        Browse
        <ArrowRightIcon className="h-3.5 w-3.5" />
      </span>
    </Link>
  );
}
