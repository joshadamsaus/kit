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

// "pantha" is "Pantha", and "flight-plans" is "Flight Plans".
function folderName(folder: string): string {
  return folder
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function createContentMetadata({
  site,
  collections,
}: {
  site: { name: string };
  collections: CollectionsConfig;
}) {
  // The collection "blog" gives "Title · Blog · Site".
  // A grouped one also shows the folder it's in, so ...
  // "products/pantha/blog" gives "Title · Blog · Pantha · Site".
  function pageTitle({ meta, collection }: ContentDocument): string {
    const label = collections[collection]?.label;
    const group = collection.split("/").at(-2);
    return [meta.title, label, group && folderName(group), site.name]
      .filter(Boolean)
      .join(" · ");
  }

  // Title, description, canonical URL and Open Graph for any page. A page's
  // openGraph replaces the root layout's, so it repeats the site-wide fields.
  function pageMetadata({
    title,
    description,
    path,
  }: {
    title: string;
    description: string;
    path: string;
  }): PageMetadata {
    return {
      title,
      description,
      alternates: { canonical: path },
      openGraph: {
        type: "website",
        siteName: site.name,
        url: path,
        title,
        description,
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

  return { pageMetadata, contentMetadata };
}
