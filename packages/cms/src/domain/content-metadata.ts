import type { ContentHref, EntitiesConfig, SiteConfig } from "../config";
import type { ContentDocument, ContentEntity } from "../data/content-document";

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
  entities,
  href,
}: {
  site: SiteConfig;
  entities: EntitiesConfig;
  href: ContentHref;
}) {
  // "Title · Site", or "Title · Product · Site".
  function titleOf(title: string, entity: ContentEntity): string {
    const product = entity === "company" ? undefined : entities[entity]?.name;
    return [title, product, site.name].filter(Boolean).join(" · ");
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
    const url = href.entry(document);

    return {
      title: titleOf(meta.title, document.entity),
      description: meta.description,
      alternates: {
        canonical: url,
        types: { "text/markdown": href.markdown(document) },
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
