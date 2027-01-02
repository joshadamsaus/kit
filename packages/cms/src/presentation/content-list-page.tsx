import { SubTitleText, textVariants } from "@joshadamsaus/ui/components/text";
import { Suspense } from "react";
import type { CollectionsConfig } from "../data/collection-config";
import type { Author, ContentDocument } from "../data/content-document";
import { contentPath } from "../domain/content-views";
import type { LinkComponent } from "./content-article-layout";
import { ContentCard } from "./content-card";
import {
  ContentFeed,
  ContentFeedFallback,
  type ContentFilter,
} from "./content-feed";

// The page that lists entries, e.g. a collection at /blog.
export function ContentListPage({
  label,
  intro,
  documents,
  collections,
  authors,
  filters = [],
  linkComponent,
}: {
  label: string;
  intro: string;
  documents: ContentDocument[];
  // For the label on each card.
  collections: CollectionsConfig;
  authors: Record<string, Author>;
  // Dropdowns beside the search. getValue returns which option an entry belongs to.
  filters?: (ContentFilter & {
    getValue: (document: ContentDocument) => string;
  })[];
  linkComponent?: LinkComponent;
}) {
  const feed = {
    items: documents.map((document) => ({
      path: contentPath(document),
      searchText: `${document.meta.title} ${document.meta.description}`,
      filterValues: Object.fromEntries(
        filters.map(({ param, getValue }) => [param, getValue(document)]),
      ),
      card: (
        <ContentCard
          document={document}
          collections={collections}
          authors={authors}
          linkComponent={linkComponent}
        />
      ),
    })),
    // Without getValue, as functions can't be sent to the browser.
    filters: filters.map(({ param, label, options }) => ({
      param,
      label,
      options,
    })),
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-8 py-12">
      <h1 className={textVariants({ variant: "title" })}>{label}</h1>
      <SubTitleText>{intro}</SubTitleText>
      <div className="pt-6">
        {documents.length === 0 ? (
          <p className="text-muted-foreground">Nothing here yet.</p>
        ) : (
          <Suspense fallback={<ContentFeedFallback {...feed} />}>
            <ContentFeed {...feed} />
          </Suspense>
        )}
      </div>
    </div>
  );
}
