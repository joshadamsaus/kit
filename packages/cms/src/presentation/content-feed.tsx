"use client";

import {
  FilterDropdown,
  type FilterOption,
} from "@joshadamsaus/ui/components/filter-dropdown";
import { SearchInput } from "@joshadamsaus/ui/components/search-input";
import { Button } from "@joshadamsaus/ui/components/ui/button";
import { useSearchParams } from "next/navigation";
import {
  Fragment,
  startTransition,
  useOptimistic,
  type ReactNode,
} from "react";
import { ContentCardGrid } from "./content-card";

export type ContentFilter = {
  // Its name in the URL, e.g. "type" for ?type=docs.
  param: string;
  label: string;
  options: FilterOption<string>[];
};

export type ContentFeedItem = {
  path: string;
  searchText: string;
  // The entry's value for each filter, e.g. { type: "docs" }.
  filterValues: Record<string, string>;
  // Rendered on the server, so only the card's text is sent to the browser, and the
  // site's own link component can be used in it.
  card: ReactNode;
};

type ContentFeedProps = { items: ContentFeedItem[]; filters: ContentFilter[] };

type FeedFilters = {
  // The picked options of each filter, by its param.
  selected: Record<string, string[]>;
  query: string;
};

// Comma-separated values from the URL, keeping only known ones.
function listParam(
  value: string | null,
  options: FilterOption<string>[],
): string[] {
  return (value ?? "")
    .split(",")
    .filter((item) => options.some((option) => option.value === item));
}

// The filters live in the URL (?type=docs,changelog&q=agent), so a filtered view can be
// shared. replaceState updates useSearchParams without a navigation, and keeps every
// keystroke out of the browser history.
function useFeedFilters(filters: ContentFilter[]) {
  const searchParams = useSearchParams();
  // useSearchParams updates just after the URL does. Without useOptimistic, typing in the
  // middle of a search would move the cursor to the end.
  const [current, setCurrent] = useOptimistic<FeedFilters>({
    selected: Object.fromEntries(
      filters.map(({ param, options }) => [
        param,
        listParam(searchParams.get(param), options),
      ]),
    ),
    query: searchParams.get("q") ?? "",
  });

  const set = (next: Partial<FeedFilters>) => {
    const { selected, query } = { ...current, ...next };
    const params = new URLSearchParams();
    for (const [param, values] of Object.entries(selected)) {
      if (values.length > 0) params.set(param, values.join(","));
    }
    if (query) params.set("q", query);
    const search = params.toString();
    startTransition(() => {
      setCurrent({ selected, query });
      window.history.replaceState(
        null,
        "",
        search ? `?${search}` : window.location.pathname,
      );
    });
  };

  const clear = () => set({ selected: {}, query: "" });

  return { ...current, set, clear };
}

// The feed, reading its filters from the URL.
export function ContentFeed({ items, filters }: ContentFeedProps) {
  return (
    <ContentFeedView
      items={items}
      filters={filters}
      {...useFeedFilters(filters)}
    />
  );
}

const noop = () => {};

// The unfiltered feed, rendered on the server as the Suspense fallback so crawlers see
// every entry before the URL filters apply in the browser.
export function ContentFeedFallback({ items, filters }: ContentFeedProps) {
  return (
    <ContentFeedView
      items={items}
      filters={filters}
      selected={{}}
      query=""
      set={noop}
      clear={noop}
      isFallback
    />
  );
}

// Filter dropdowns on the left, search on the right. They all apply together, and an empty
// selection means no filter. Without filters, there's only the search.
function ContentFeedView({
  items,
  filters,
  selected,
  query,
  set,
  clear,
  isFallback = false,
}: ContentFeedProps &
  FeedFilters & {
    set: (next: Partial<FeedFilters>) => void;
    clear: () => void;
    // Stops typing that would be lost when the real feed replaces the fallback.
    isFallback?: boolean;
  }) {
  const q = query.trim().toLowerCase();
  const hasFilters = filters.length > 0;

  const visible = items.filter(({ searchText, filterValues }) => {
    const matchall = filters.every(({ param }) => {
      const values = selected[param] ?? [];
      return values.length === 0 || values.includes(filterValues[param]!);
    });
    return matchall && searchText.toLowerCase().includes(q);
  });

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {hasFilters && (
          <div className="flex gap-2 sm:mr-auto">
            {filters.map(({ param, label, options }) => (
              <FilterDropdown
                key={param}
                label={label}
                options={options}
                selected={selected[param] ?? []}
                aria-disabled={isFallback}
                onChange={(values) =>
                  set({ selected: { ...selected, [param]: values } })
                }
              />
            ))}
          </div>
        )}
        <SearchInput
          value={query}
          readOnly={isFallback}
          onChange={(event) => set({ query: event.target.value })}
          placeholder="Search"
          aria-label="Search posts"
          className="sm:w-84"
        />
        {hasFilters && (
          <Button variant="outline" size="sm" onClick={clear}>
            Clear filters
          </Button>
        )}
      </div>

      {visible.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-10 text-sm text-muted-foreground">
          No results.
          <Button variant="outline" size="sm" onClick={clear}>
            {hasFilters ? "Clear filters" : "Clear search"}
          </Button>
        </div>
      ) : (
        <ContentCardGrid>
          {visible.map(({ path, card }) => (
            <Fragment key={path}>{card}</Fragment>
          ))}
        </ContentCardGrid>
      )}
    </div>
  );
}
