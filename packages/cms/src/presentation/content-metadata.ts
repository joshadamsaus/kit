import type { CollectionsConfig } from "../data/collection-config";
import type { ContentDocument } from "../data/content-document";
import { contentPath } from "../domain/content-views";

// The subset of Next's Metadata that this file produces.
export type PageMetadata = {
  title?: string;
  description?: string;
  alternates?: {
    canonical: string;
    types?: Record<string, string>;
  };
  openGraph?: {
    siteName: string;
    url: string;
    title: string;
    description: string;
  } & (
    | { type: "website" }
    | { type: "article"; publishedTime: string; modifiedTime: string }
  );
};

export function createContentMetadata({
  site,
  collections,
}: {
  site: { name: string };
  collections: CollectionsConfig;
}) {
  // "Title · Collection label · Site", e.g. "Hello world · Blog · Josh Adams".
  function pageTitle({ meta, collection }: ContentDocument): string {
    const label = collections[collection]?.label;
    return [meta.title, label, site.name].filter(Boolean).join(" · ");
  }

  // The page that lists a collection's entries. Its title is "Collection label · Site".
  function collectionMetadata(collection: string): PageMetadata {
    const { label, intro } = collections[collection] ?? {};
    const title = `${label} · ${site.name}`;
    const url = `/${collection}`;

    return {
      title,
      description: intro,
      alternates: { canonical: url },
      // A page's openGraph replaces the root layout's, so it repeats the site-wide fields.
      openGraph: {
        type: "website",
        siteName: site.name,
        url,
        title,
        description: intro ?? "",
      },
    };
  }

  // Title, description, canonical URL and markdown alternate for a content entry page.
  function contentMetadata(document: ContentDocument | null): PageMetadata {
    if (!document) return {};

    const { meta } = document;
    const url = contentPath(document);

    return {
      title: pageTitle(document),
      description: meta.description,
      alternates: {
        canonical: url,
        types: { "text/markdown": `${url}.md` },
      },
      // Preview card when the URL is shared. `article` adds publish and update dates.
      openGraph: {
        type: "article",
        siteName: site.name,
        url,
        title: meta.title,
        description: meta.description,
        publishedTime: meta.createdAt,
        modifiedTime: meta.updatedAt,
      },
    };
  }

  return { collectionMetadata, contentMetadata };
}
