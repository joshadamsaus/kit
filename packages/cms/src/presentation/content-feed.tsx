import type { CollectionsConfig } from "../data/collection-config";
import type { Author, ContentDocument } from "../data/content-document";
import { contentPath } from "../domain/content-views";
import { ContentCard } from "./content-card";
import { ContentListEmpty } from "./content-list-empty";
import { FilterableCards, type CardFilter } from "./filterable-cards";

// A dropdown beside the search. getValue returns which option an entry belongs to.
export type ContentFilter = CardFilter & {
  getValue: (document: ContentDocument) => string;
};

// Entries as cards, with a search and optional filters.
export function ContentFeed({
  documents,
  collections,
  authors,
  filters = [],
}: {
  documents: ContentDocument[];
  // For the label on each card.
  collections: CollectionsConfig;
  authors: Record<string, Author>;
  filters?: ContentFilter[];
}) {
  if (documents.length === 0) return <ContentListEmpty />;

  return (
    <FilterableCards
      // Without getValue, as functions can't be sent to the browser.
      filters={filters.map(({ param, label, options }) => ({
        param,
        label,
        options,
      }))}
      items={documents.map((document) => ({
        id: contentPath(document),
        searchText: `${document.meta.title} ${document.meta.description}`,
        filterValues: Object.fromEntries(
          filters.map(({ param, getValue }) => [param, getValue(document)]),
        ),
        card: (
          <ContentCard
            document={document}
            collections={collections}
            authors={authors}
          />
        ),
      }))}
    />
  );
}
