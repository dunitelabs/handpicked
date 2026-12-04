"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { SearchIcon } from "@/components/icons";

/**
 * The persistent search in the header. Submitting jumps to the full directory
 * (`/sites`) with the query in the URL, which the gallery reads on mount.
 */
export function HeaderSearch({ count }: { count: number }) {
  const router = useRouter();
  const [value, setValue] = useState("");

  return (
    <form
      role="search"
      className="header-search"
      onSubmit={(event) => {
        event.preventDefault();
        const query = value.trim();
        router.push(query ? `/sites?q=${encodeURIComponent(query)}` : "/sites");
      }}
    >
      <SearchIcon className="header-search-icon" />
      <input
        type="search"
        name="q"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={`Search ${count} hand-picked sites…`}
        aria-label="Search sites"
        className="header-search-input"
      />
      <kbd className="header-search-kbd" aria-hidden="true">
        ↵
      </kbd>
    </form>
  );
}
