import type { ReactNode } from "react";
import type { CollectionsConfig } from "../data/collection-config";
import type { Author, ContentDocument } from "../data/content-document";
import {
  contentPath,
  getAuthors,
  relatedDocuments,
} from "../domain/content-views";
import {
  ContentArticleLayout,
  type LinkComponent,
} from "./content-article-layout";
import { ContentCard, ContentCardGrid } from "./content-card";

// One entry's page, e.g. /blog/hello-world: the article, then links to other entries.
export function ContentEntryPage({
  document,
  body,
  documents,
  collections,
  authors,
  linkComponent,
}: {
  document: ContentDocument;
  // The entry's compiled markdown.
  body: ReactNode;
  // Every entry on the site, to choose "More to read" from.
  documents: ContentDocument[];
  // For the labels in the breadcrumb and on each card.
  collections: CollectionsConfig;
  authors: Record<string, Author>;
  linkComponent?: LinkComponent;
}) {
  const path = contentPath(document);
  // Crawlers find pages by following links, and readers stay longer.
  const related = relatedDocuments(document, documents);

  return (
    <>
      <ContentArticleLayout
        document={document}
        body={body}
        authors={getAuthors(document, authors)}
        breadcrumbs={[
          { label: "Home", href: "/" },
          {
            label:
              collections[document.collection]?.label ?? document.collection,
            href: `/${document.collection}`,
          },
          { label: document.meta.title, href: path },
        ]}
        markdownUrl={`${path}.md`}
        linkComponent={linkComponent}
      />
      {related.length > 0 && (
        <section
          aria-label="More to read"
          className="mx-auto w-full max-w-6xl px-8 pb-20"
        >
          <h2 className="pb-6 text-2xl font-bold">More to read</h2>
          <ContentCardGrid>
            {related.map((entry) => (
              <ContentCard
                key={contentPath(entry)}
                document={entry}
                collections={collections}
                authors={authors}
                linkComponent={linkComponent}
              />
            ))}
          </ContentCardGrid>
        </section>
      )}
    </>
  );
}
