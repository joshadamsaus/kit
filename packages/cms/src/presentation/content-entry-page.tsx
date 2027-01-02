import type { ReactNode } from "react";
import type { CollectionsConfig } from "../data/collection-config";
import type { Author, ContentDocument } from "../data/content-document";
import { contentPath, relatedDocuments } from "../domain/content-views";
import { ContentArticleHeader } from "./content-article-header";
import { ContentArticleLayout } from "./content-article-layout";
import { ContentCard, ContentCardGrid } from "./content-card";

// One entry's page, e.g. /blog/hello-world: the article, then links to other entries.
export function ContentEntryPage({
  document,
  body,
  documents,
  collections,
  authors,
}: {
  document: ContentDocument;
  // The entry's compiled markdown.
  body: ReactNode;
  // Every entry on the site, to choose "More to read" from.
  documents: ContentDocument[];
  // For the labels in the breadcrumb and on each card.
  collections: CollectionsConfig;
  authors: Record<string, Author>;
}) {
  // Crawlers find pages by following links, and readers stay longer.
  const related = relatedDocuments(document, documents);

  return (
    <>
      <ContentArticleLayout
        document={document}
        header={
          <ContentArticleHeader
            document={document}
            collections={collections}
            authors={authors}
          />
        }
        body={body}
        markdownUrl={`${contentPath(document)}.md`}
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
              />
            ))}
          </ContentCardGrid>
        </section>
      )}
    </>
  );
}
