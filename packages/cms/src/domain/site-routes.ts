import type {
  ContentEntity,
  ContentKind,
  ContentRef,
} from "../data/content-document";

// Singular names for card badges and the Type filter.
export const kindLabels = {
  blog: "Blog",
  changelog: "Changelog",
  "use-cases": "Use case",
  "coming-soon": "Coming soon",
  skills: "Skill",
  docs: "Docs",
} as const satisfies Record<ContentKind, string>;

// Index page names, e.g. for breadcrumbs. Intro text belongs to each site.
export const kindIndexLabels = {
  blog: "Blog",
  changelog: "Changelog",
  "use-cases": "Use cases",
  "coming-soon": "Coming soon",
  skills: "Skills",
  docs: "Docs",
} as const satisfies Record<ContentKind, string>;

function basePathOf(entity: ContentEntity): string {
  return entity === "company" ? "" : `/products/${entity}`;
}

// URLs mirror the content folders: /blog/<slug> and /products/<entity>/<kind>/<slug>.
// The company's and every product's blog posts share the /blog index.
export const href = {
  index: (entity: ContentEntity, kind: ContentKind) => {
    return kind === "blog" ? "/blog" : `${basePathOf(entity)}/${kind}`;
  },
  entry: ({ entity, kind, slug }: ContentRef) => {
    return `${basePathOf(entity)}/${kind}/${slug}`;
  },
  markdown: (ref: ContentRef) => {
    return `${href.entry(ref)}.md`;
  },
};
