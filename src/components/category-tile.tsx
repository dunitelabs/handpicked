import Link from "next/link";
import type { CSSProperties } from "react";

import type { Category } from "@/lib/schema";

/** A compact category tile for the homepage grid — name, count, and a line of copy. */
export function CategoryTile({ category, count }: { category: Category; count: number }) {
  return (
    <Link
      href={`/categories/${category.slug}`}
      className="cat-tile group"
      style={{ "--accent": category.accent } as CSSProperties}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-[15px] leading-tight font-semibold tracking-tight text-paper transition-colors group-hover:text-accent">
          {category.name}
        </h3>
        <span className="cat-tile-count">{count}</span>
      </div>
      <p className="text-[12.5px] leading-snug text-muted">{category.description}</p>
    </Link>
  );
}
