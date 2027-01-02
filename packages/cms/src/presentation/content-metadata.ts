import type { Metadata } from "next";
import type { CollectionsConfig } from "../data/collection-config";
import type { ContentDocument } from "../data/content-document";
import { collectionLabel, contentPath } from "../domain/content-views";

export function createContentMetadata({
  site,
  collections,
}: {
  site: { name: string };
  collections: CollectionsConfig;
}) {
  // "Title · Collection label · Site", e.g. "Hello world · Blog · Josh Adams".
  function pageTitle({ meta, collection }: ContentDocument): string {
    const label = collectionLabel(collection, collections);
    return [meta.title, label, site.name].join(" · ");
  }

  // The page that lists a collection's entries. Its title is "Collection label · Site".
  function collectionMetadata(collection: string): Metadata {
    const title = `${collectionLabel(collection, collections)} · ${site.name}`;
    const intro = collections[collection]?.intro;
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
  function contentMetadata(document: ContentDocument | null): Metadata {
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
