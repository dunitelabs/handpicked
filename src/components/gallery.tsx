"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";

import {
  ChevronDownIcon,
  GridViewIcon,
  ListViewIcon,
  RowsIcon,
  SearchIcon,
  ShuffleIcon,
  StarIcon,
  XIcon,
} from "@/components/icons";
import { SiteCard, type SiteCardView } from "@/components/site-card";
import type { Site } from "@/lib/schema";

export type CategoryOption = {
  slug: string;
  name: string;
  count: number;
  accent: string;
};

type SortKey = "featured" | "newest" | "az";

const sortOptions: Array<{ key: SortKey; label: string }> = [
  { key: "featured", label: "Featured first" },
  { key: "newest", label: "Newest first" },
  { key: "az", label: "A – Z" },
];

const viewOptions: Array<{ key: SiteCardView; label: string; Icon: typeof GridViewIcon }> = [
  { key: "grid", label: "Grid view", Icon: GridViewIcon },
  { key: "list", label: "List view", Icon: ListViewIcon },
  { key: "compact", label: "Compact view", Icon: RowsIcon },
];

/** Deterministic per-slug hash, so "shuffle" can be re-rolled with a new seed. */
function hashSlug(value: string, seed: number) {
  let hash = seed >>> 0 || 1;
  for (let index = 0; index < value.length; index += 1) {
    hash = Math.imul(hash ^ value.charCodeAt(index), 0x01000193);
  }
  return hash >>> 0;
}

/**
 * The index: a filter sidebar (right on desktop), a toolbar with sort/shuffle/
 * layout, and a responsive grid of browser-framed cards.
 */
export function Gallery({ sites, categories }: { sites: Site[]; categories: CategoryOption[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [sort, setSort] = useState<SortKey>("featured");
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [shuffling, setShuffling] = useState(false);
  const [view, setView] = useState<SiteCardView>("grid");
  const deferredQuery = useDeferredValue(query);
  const inputRef = useRef<HTMLInputElement>(null);

  const categoryNames = useMemo(
    () => new Map(categories.map((item) => [item.slug, item.name])),
    [categories],
  );
  const categoryAccents = useMemo(
    () => new Map(categories.map((item) => [item.slug, item.accent])),
    [categories],
  );

  const genres = useMemo(() => {
    const counts = new Map<string, number>();
    for (const site of sites) {
      for (const tag of site.tags) {
        counts.set(tag, (counts.get(tag) ?? 0) + 1);
      }
    }
    return [...counts.entries()]
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => (b.count === a.count ? a.tag.localeCompare(b.tag) : b.count - a.count));
  }, [sites]);

  const featuredCount = useMemo(() => sites.filter((site) => site.featured).length, [sites]);

  // Pick up `?q=` from a share link (or any deep link). Reading the URL once on
  // mount is intentional, so we opt out of the set-state heuristic.
  useEffect(() => {
    const initial = new URLSearchParams(window.location.search).get("q");
    if (initial) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of ?q= on mount
      setQuery(initial);
    }
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const typing =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target?.isContentEditable;

      if (event.key === "/" && !typing) {
        event.preventDefault();
        inputRef.current?.focus();
      }

      if (event.key === "Escape" && target === inputRef.current) {
        setQuery("");
        inputRef.current?.blur();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const results = useMemo(() => {
    const needle = deferredQuery.trim().toLowerCase();

    const filtered = sites.filter((site) => {
      if (category !== "all" && site.category !== category) {
        return false;
      }
      if (featuredOnly && !site.featured) {
        return false;
      }
      if (selectedTags.length > 0 && !site.tags.some((tag) => selectedTags.includes(tag))) {
        return false;
      }
      if (!needle) {
        return true;
      }
      const haystack = [
        site.name,
        site.tagline,
        site.description,
        site.category,
        categoryNames.get(site.category) ?? "",
        ...site.tags,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });

    const sorted = [...filtered];
    if (shuffling) {
      sorted.sort((a, b) => hashSlug(a.slug, shuffleSeed) - hashSlug(b.slug, shuffleSeed));
    } else if (sort === "az") {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sort === "newest") {
      sorted.sort((a, b) => (a.addedAt < b.addedAt ? 1 : -1));
    } else {
      sorted.sort(
        (a, b) => Number(b.featured) - Number(a.featured) || (a.addedAt < b.addedAt ? 1 : -1),
      );
    }
    return sorted;
  }, [
    sites,
    category,
    categoryNames,
    featuredOnly,
    deferredQuery,
    sort,
    selectedTags,
    shuffling,
    shuffleSeed,
  ]);

  function toggleTag(tag: string) {
    setSelectedTags((current) =>
      current.includes(tag) ? current.filter((item) => item !== tag) : [...current, tag],
    );
  }

  function reset() {
    setCategory("all");
    setSelectedTags([]);
    setFeaturedOnly(false);
    setQuery("");
  }

  const isFiltered =
    category !== "all" || selectedTags.length > 0 || featuredOnly || query.trim().length > 0;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_248px] lg:items-start">
      {/* Main column */}
      <div className="flex flex-col gap-4">
        <label className="field">
          <SearchIcon className="h-4 w-4 shrink-0 text-muted" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name, tagline, or tag…"
            aria-label="Search sites"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="text-muted transition-colors hover:text-paper"
            >
              <XIcon className="h-3.5 w-3.5" />
            </button>
          ) : (
            <kbd className="kbd hidden sm:inline-flex">/</kbd>
          )}
        </label>

        {/* Toolbar */}
        <div className="toolbar">
          <span className="px-1.5 font-mono text-[11px] text-muted" aria-live="polite">
            <span className="tnum text-paper">{results.length}</span> sites
            {isFiltered ? " · filtered" : ""}
          </span>

          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setShuffleSeed((seed) => seed + 1);
                setShuffling(true);
              }}
              aria-pressed={shuffling}
              className="chip"
              data-active={shuffling}
            >
              <ShuffleIcon className="h-3.5 w-3.5" />
              Shuffle
            </button>

            <div className="relative">
              <select
                aria-label="Sort sites"
                className="select"
                value={shuffling ? "" : sort}
                onChange={(event) => {
                  setSort(event.target.value as SortKey);
                  setShuffling(false);
                }}
              >
                {shuffling ? (
                  <option value="" disabled>
                    Shuffled
                  </option>
                ) : null}
                {sortOptions.map((option) => (
                  <option key={option.key} value={option.key}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-1.5 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
            </div>

            <div className="segmented" role="group" aria-label="Layout">
              {viewOptions.map(({ key, label, Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setView(key)}
                  aria-pressed={view === key}
                  aria-label={label}
                  title={label}
                >
                  <Icon className="h-4 w-4" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Category scroller — the sidebar is desktop-only, so phones get a
            single horizontal row of the same filter. */}
        <div
          className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 lg:hidden"
          role="group"
          aria-label="Filter by category"
        >
          <button
            type="button"
            onClick={() => setCategory("all")}
            className="chip shrink-0 whitespace-nowrap"
            data-active={category === "all"}
          >
            All
          </button>
          {categories.map((item) => (
            <button
              key={item.slug}
              type="button"
              onClick={() => setCategory(item.slug)}
              className="chip shrink-0 whitespace-nowrap"
              data-active={category === item.slug}
            >
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ background: item.accent }}
                aria-hidden="true"
              />
              {item.name}
            </button>
          ))}
        </div>

        {/* Results */}
        {results.length > 0 ? (
          view === "grid" ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {results.map((site, index) => (
                <SiteCard
                  key={site.slug}
                  site={site}
                  categoryLabel={categoryNames.get(site.category) ?? site.category}
                  categoryAccent={categoryAccents.get(site.category)}
                  index={index}
                  priority={index < 2}
                />
              ))}
            </div>
          ) : view === "list" ? (
            <div className="flex flex-col gap-4">
              {results.map((site, index) => (
                <SiteCard
                  key={site.slug}
                  view="list"
                  site={site}
                  categoryLabel={categoryNames.get(site.category) ?? site.category}
                  categoryAccent={categoryAccents.get(site.category)}
                  index={index}
                />
              ))}
            </div>
          ) : (
            <div className="overflow-hidden rounded-lg border border-line bg-surface p-1">
              {results.map((site, index) => (
                <SiteCard
                  key={site.slug}
                  view="compact"
                  site={site}
                  categoryLabel={categoryNames.get(site.category) ?? site.category}
                  categoryAccent={categoryAccents.get(site.category)}
                  index={index}
                />
              ))}
            </div>
          )
        ) : (
          <div className="rounded-lg border border-dashed border-line bg-surface/60 px-6 py-16 text-center">
            <p className="text-lg font-semibold text-paper">No sites match those filters</p>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted">
              Try another word, or clear the filters. Think a site belongs here? Add it with a pull
              request.
            </p>
            <button type="button" onClick={reset} className="btn-ghost mt-5">
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* Sidebar — right on desktop */}
      <aside className="flex flex-col gap-5 lg:sticky lg:top-[4.5rem]">
        <div className="flex items-center justify-between">
          <span className="mono-label">Filters</span>
          {isFiltered ? (
            <button
              type="button"
              onClick={reset}
              className="text-xs font-medium text-accent transition-opacity hover:opacity-80"
            >
              Reset
            </button>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => setFeaturedOnly((value) => !value)}
          className="facet"
          data-active={featuredOnly}
        >
          <StarIcon className="h-3.5 w-3.5" />
          Featured only
          <span className="facet-count">{featuredCount}</span>
        </button>

        <section>
          <h3 className="mono-label mb-2">Category</h3>
          <div className="flex flex-col gap-0.5">
            <button
              type="button"
              onClick={() => setCategory("all")}
              className="facet"
              data-active={category === "all"}
            >
              All sites
              <span className="facet-count">{sites.length}</span>
            </button>
            {categories.map((item) => (
              <button
                key={item.slug}
                type="button"
                onClick={() => setCategory(item.slug)}
                className="facet"
                data-active={category === item.slug}
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ background: item.accent }}
                  aria-hidden="true"
                />
                <span className="truncate">{item.name}</span>
                <span className="facet-count">{item.count}</span>
              </button>
            ))}
          </div>
        </section>

        <section>
          <h3 className="mono-label mb-2">Tags</h3>
          <div className="flex flex-wrap gap-1.5">
            {genres.map(({ tag, count }) => {
              const isActive = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  aria-pressed={isActive}
                  data-active={isActive}
                  className="tag-pill"
                >
                  #{tag}
                  <span className="ml-1 opacity-60">{count}</span>
                </button>
              );
            })}
          </div>
        </section>
      </aside>
    </div>
  );
}
