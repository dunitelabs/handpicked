"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";

import {
  ChevronDownIcon,
  FilterIcon,
  GridViewIcon,
  ListViewIcon,
  RowsIcon,
  SearchIcon,
  ShuffleIcon,
  SparkIcon,
  XIcon,
} from "@/components/icons";
import { SiteCard, type SiteCardView } from "@/components/site-card";
import type { Site } from "@/lib/schema";
import { cn } from "@/lib/utils";

export type CategoryOption = {
  slug: string;
  name: string;
  count: number;
  accent: string;
};

type SortKey = "featured" | "newest" | "az";

const sortOptions: Array<{ key: SortKey; label: string }> = [
  { key: "featured", label: "Featured" },
  { key: "newest", label: "Newest" },
  { key: "az", label: "A–Z" },
];

const viewOptions: Array<{ key: SiteCardView; label: string; Icon: typeof GridViewIcon }> = [
  { key: "grid", label: "Grid view", Icon: GridViewIcon },
  { key: "list", label: "List view", Icon: ListViewIcon },
  { key: "compact", label: "Compact view", Icon: RowsIcon },
];

const GENRE_LIMIT = 12;

/** Deterministic per-slug hash, so "shuffle" can be re-rolled with a new seed. */
function hashSlug(value: string, seed: number) {
  let hash = seed >>> 0 || 1;
  for (let index = 0; index < value.length; index += 1) {
    hash = Math.imul(hash ^ value.charCodeAt(index), 0x01000193);
  }
  return hash >>> 0;
}

export function Gallery({ sites, categories }: { sites: Site[]; categories: CategoryOption[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [sort, setSort] = useState<SortKey>("featured");
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [shuffling, setShuffling] = useState(false);
  const [view, setView] = useState<SiteCardView>("grid");
  const [genresExpanded, setGenresExpanded] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const deferredQuery = useDeferredValue(query);
  const inputRef = useRef<HTMLInputElement>(null);

  const categoryNames = useMemo(
    () => new Map(categories.map((item) => [item.slug, item.name])),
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

  const visibleGenres = genresExpanded ? genres : genres.slice(0, GENRE_LIMIT);

  // Pick up `?q=` from the header search (or any deep link). Reading the URL
  // once on mount is intentional, so we opt out of the set-state heuristic.
  useEffect(() => {
    const initial = new URLSearchParams(window.location.search).get("q");
    if (initial) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of ?q= on mount
      setQuery(initial);
    }
  }, []);

  const results = useMemo(() => {
    const needle = deferredQuery.trim().toLowerCase();

    const filtered = sites.filter((site) => {
      if (category !== "all" && site.category !== category) {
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
  }, [sites, category, categoryNames, deferredQuery, sort, selectedTags, shuffling, shuffleSeed]);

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

  function toggleTag(tag: string) {
    setSelectedTags((current) =>
      current.includes(tag) ? current.filter((item) => item !== tag) : [...current, tag],
    );
  }

  function reset() {
    setCategory("all");
    setSelectedTags([]);
    setQuery("");
  }

  const isFiltered = category !== "all" || selectedTags.length > 0 || query.trim().length > 0;
  const activeCount = (category !== "all" ? 1 : 0) + selectedTags.length + (query.trim() ? 1 : 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <p className="text-sm text-muted" aria-live="polite">
            <span className="font-medium text-paper">{results.length}</span>{" "}
            {results.length === 1 ? "site" : "sites"}
            {isFiltered
              ? results.length === 1
                ? " matches your filters"
                : " match your filters"
              : " in the collection"}
          </p>
          {isFiltered ? (
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-[#414652] hover:text-paper"
            >
              <XIcon className="h-3 w-3" />
              Reset
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFiltersOpen((open) => !open)}
            aria-expanded={filtersOpen}
            aria-controls="site-filters"
            className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/60 px-3.5 py-2 text-xs font-medium text-paper transition-colors hover:border-[#414652] min-[960px]:hidden"
          >
            <FilterIcon className="h-3.5 w-3.5 text-lime" />
            Filters
            {activeCount > 0 ? (
              <span className="grid h-4 min-w-4 place-items-center rounded-full bg-lime px-1 font-mono text-[10px] font-semibold text-ink">
                {activeCount}
              </span>
            ) : null}
          </button>

          <button
            type="button"
            onClick={() => {
              setShuffleSeed((seed) => seed + 1);
              setShuffling(true);
            }}
            aria-pressed={shuffling}
            className={cn("filter-chip", shuffling ? "filter-chip-active" : "")}
          >
            <ShuffleIcon className="h-3.5 w-3.5" />
            Shuffle
          </button>

          <div className="segmented" role="group" aria-label="Sort sites">
            {sortOptions.map((option) => (
              <button
                key={option.key}
                type="button"
                onClick={() => {
                  setSort(option.key);
                  setShuffling(false);
                }}
                aria-pressed={!shuffling && sort === option.key}
              >
                {option.label}
              </button>
            ))}
          </div>

          <div className="view-toggle" role="group" aria-label="Layout">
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

      <div className="flex flex-col gap-8 min-[960px]:flex-row min-[960px]:items-start min-[960px]:gap-10">
        <aside
          id="site-filters"
          className={cn(
            "min-[960px]:sticky min-[960px]:top-24 min-[960px]:block min-[960px]:max-h-[calc(100dvh-7rem)] min-[960px]:w-[17.5rem] min-[960px]:shrink-0 min-[960px]:[scrollbar-width:thin] min-[960px]:overflow-y-auto min-[960px]:pr-2",
            filtersOpen ? "block" : "hidden",
          )}
        >
          <div className="flex flex-col gap-5 rounded-[1.6rem] border border-line bg-gradient-to-b from-white/[0.05] to-white/[0.015] p-4 shadow-[0_30px_80px_-50px_rgba(0,0,0,0.9)]">
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search sites..."
                aria-label="Search sites"
                className="h-11 w-full rounded-xl border border-line bg-ink/70 pr-10 pl-10 text-sm text-paper placeholder:text-muted/70 focus:border-lime/60 focus:outline-none"
              />
              <kbd className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded border border-line bg-ink px-1.5 py-0.5 font-mono text-[10px] text-muted sm:block">
                /
              </kbd>
            </div>

            <section className="flex flex-col gap-1" aria-labelledby="filter-categories">
              <h3
                id="filter-categories"
                className="px-1 font-mono text-[10px] tracking-[0.18em] text-muted uppercase"
              >
                Categories
              </h3>
              <div
                className="mt-1 flex flex-col gap-0.5"
                role="group"
                aria-labelledby="filter-categories"
              >
                <button
                  type="button"
                  onClick={() => setCategory("all")}
                  aria-pressed={category === "all"}
                  className={cn(
                    "group flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm transition-colors",
                    category === "all"
                      ? "font-medium text-paper"
                      : "text-muted hover:bg-white/[0.04] hover:text-paper",
                  )}
                  style={
                    category === "all"
                      ? {
                          background: "color-mix(in oklab, #d8ff4f 12%, transparent)",
                          boxShadow: "inset 2px 0 0 #d8ff4f",
                        }
                      : undefined
                  }
                >
                  <SparkIcon className="h-3.5 w-3.5 text-lime" />
                  <span className="flex-1">All sites</span>
                  <span className="font-mono text-[11px] text-muted">{sites.length}</span>
                </button>

                {categories.map((item) => {
                  const active = category === item.slug;
                  return (
                    <button
                      key={item.slug}
                      type="button"
                      onClick={() => setCategory(item.slug)}
                      aria-pressed={active}
                      className={cn(
                        "group flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm transition-colors",
                        active
                          ? "font-medium text-paper"
                          : "text-muted hover:bg-white/[0.04] hover:text-paper",
                      )}
                      style={
                        active
                          ? {
                              background: `color-mix(in oklab, ${item.accent} 14%, transparent)`,
                              boxShadow: `inset 2px 0 0 ${item.accent}`,
                            }
                          : undefined
                      }
                    >
                      <span
                        className="h-2 w-2 shrink-0 rounded-full transition-transform duration-200 group-hover:scale-125"
                        style={{ background: item.accent }}
                        aria-hidden="true"
                      />
                      <span className="flex-1 truncate">{item.name}</span>
                      <span className="font-mono text-[11px] text-muted">{item.count}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            <div className="h-px bg-line/70" />

            <section className="flex flex-col gap-2.5" aria-labelledby="filter-genres">
              <div className="flex items-center justify-between px-1">
                <h3
                  id="filter-genres"
                  className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase"
                >
                  Genres
                </h3>
                {selectedTags.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => setSelectedTags([])}
                    className="text-[10px] font-medium text-muted transition-colors hover:text-paper"
                  >
                    Clear
                  </button>
                ) : null}
              </div>

              <div className="flex flex-wrap gap-1.5" role="group" aria-labelledby="filter-genres">
                {visibleGenres.map(({ tag, count }) => {
                  const active = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      aria-pressed={active}
                      className={cn(
                        "rounded-full border px-2.5 py-1 font-mono text-[11px] transition-colors",
                        active
                          ? "border-lime bg-lime text-ink"
                          : "border-line bg-white/[0.02] text-muted hover:border-[#414652] hover:text-paper",
                      )}
                    >
                      #{tag}
                      <span className={cn("ml-1", active ? "text-ink/60" : "text-muted/60")}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {genres.length > GENRE_LIMIT ? (
                <button
                  type="button"
                  onClick={() => setGenresExpanded((expanded) => !expanded)}
                  className="mt-0.5 inline-flex items-center gap-1 self-start text-[11px] font-medium text-muted transition-colors hover:text-paper"
                  aria-expanded={genresExpanded}
                >
                  {genresExpanded ? "Show fewer genres" : `Show all ${genres.length} genres`}
                  <ChevronDownIcon
                    className={cn(
                      "h-3 w-3 transition-transform duration-200",
                      genresExpanded ? "rotate-180" : "",
                    )}
                  />
                </button>
              ) : null}
            </section>

            <button
              type="button"
              onClick={() => setFiltersOpen(false)}
              className="btn-primary w-full min-[960px]:hidden"
            >
              Show {results.length} {results.length === 1 ? "site" : "sites"}
            </button>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          {results.length > 0 ? (
            view === "compact" ? (
              <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface/30">
                {results.map((site, index) => (
                  <SiteCard
                    key={site.slug}
                    view="compact"
                    site={site}
                    categoryLabel={categoryNames.get(site.category) ?? site.category}
                    index={index}
                  />
                ))}
              </div>
            ) : (
              <div
                className={cn(
                  view === "list"
                    ? "flex flex-col gap-4"
                    : "grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3",
                )}
              >
                {results.map((site, index) => (
                  <SiteCard
                    key={site.slug}
                    view={view}
                    site={site}
                    categoryLabel={categoryNames.get(site.category) ?? site.category}
                    index={index}
                    priority={index < 3}
                  />
                ))}
              </div>
            )
          ) : (
            <div className="rounded-3xl border border-dashed border-line bg-surface/30 px-6 py-16 text-center">
              <p className="display-title text-3xl">Nothing here yet</p>
              <p className="mx-auto mt-3 max-w-md text-sm text-muted">
                No sites match those filters. Try a different word or genre, or add the site you
                were looking for with a pull request.
              </p>
              <button type="button" onClick={reset} className="btn-ghost mt-6">
                Clear filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
