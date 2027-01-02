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
  Suspense,
  useOptimistic,
  type ReactNode,
} from "react";
import { ContentCardGrid } from "./content-card";

export type CardFilter = {
  // Its name in the URL, e.g. "type" for ?type=docs.
  param: string;
  label: string;
  options: FilterOption<string>[];
};

export type FilterableCard = {
  id: string;
  searchText: string;
  // The card's value for each filter, e.g. { type: "docs" }.
  filterValues: Record<string, string>;
  // Rendered on the server, so the card's own code isn't sent to the browser.
  card: ReactNode;
};

type FilterableCardsProps = { items: FilterableCard[]; filters: CardFilter[] };

// Cards with a search and filters, kept in the URL (?type=docs,changelog&q=agent) so a
// filtered view can be shared.
//
// The server doesn't know the URL's filters when it builds the page, so it shows every card,
// which is also what crawlers see. The browser then swaps in the filtered ones.
export function FilterableCards(props: FilterableCardsProps) {
  return (
    <Suspense fallback={<CardsView {...props} />}>
      <CardsFromUrl {...props} />
    </Suspense>
  );
}

function CardsFromUrl(props: FilterableCardsProps) {
  return <CardsView {...props} searchParams={useSearchParams()} />;
}

// Filter dropdowns on the left, search on the right. They all apply together, and an empty
// selection means no filter. Without filters, there's only the search.
function CardsView({
  items,
  filters,
  searchParams,
}: FilterableCardsProps & {
  // Left out until the browser has read the URL.
  searchParams?: URLSearchParams;
}) {
  const [params, setParams] = useUrlParams(searchParams);
  const query = params.get("q") ?? "";
  const hasFilters = filters.length > 0;

  // The picked options of a filter, ignoring unknown ones in the URL.
  const picked = ({ param, options }: CardFilter) =>
    (params.get(param) ?? "")
      .split(",")
      .filter((value) => options.some((option) => option.value === value));

  const setParam = (name: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    setParams(next);
  };
  const clear = () => setParams(new URLSearchParams());

  const visible = items.filter(
    ({ searchText, filterValues }) =>
      searchText.toLowerCase().includes(query.trim().toLowerCase()) &&
      filters.every((filter) => {
        const values = picked(filter);
        return (
          values.length === 0 || values.includes(filterValues[filter.param]!)
        );
      }),
  );

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {hasFilters && (
          <div className="flex gap-2 sm:mr-auto">
            {filters.map((filter) => (
              <FilterDropdown
                key={filter.param}
                label={filter.label}
                options={filter.options}
                selected={picked(filter)}
                aria-disabled={!searchParams}
                onChange={(values) => setParam(filter.param, values.join(","))}
              />
            ))}
          </div>
        )}
        <SearchInput
          value={query}
          // Stops typing that would be lost when the browser swaps the cards in.
          readOnly={!searchParams}
          onChange={(event) => setParam("q", event.target.value)}
          placeholder="Search"
          aria-label="Search"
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
          {visible.map(({ id, card }) => (
            <Fragment key={id}>{card}</Fragment>
          ))}
        </ContentCardGrid>
      )}
    </div>
  );
}

// The URL's parameters, and a function to replace them. replaceState doesn't load a page, and
// keeps every keystroke out of the browser history.
function useUrlParams(searchParams = new URLSearchParams()) {
  // useSearchParams updates just after the URL does. Without useOptimistic, typing in the
  // middle of a search would move the cursor to the end.
  const [search, setSearch] = useOptimistic(searchParams.toString());

  const setParams = (next: URLSearchParams) => {
    startTransition(() => {
      setSearch(next.toString());
      window.history.replaceState(
        null,
        "",
        next.size > 0 ? `?${next}` : window.location.pathname,
      );
    });
  };

  return [new URLSearchParams(search), setParams] as const;
}
