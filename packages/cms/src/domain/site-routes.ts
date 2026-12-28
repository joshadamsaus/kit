import { SITE_URL } from "./site-config";
import type {
  ContentEntity,
  ContentKind,
  ContentRef,
} from "../data/content-document";

// Kinds each entity publishes. A kind with no files yet still has an index page,
// so menus never link to a 404. Company blog posts and every product's blog posts
// share the /blog index.
export const kindsOf = {
  company: ["blog"],
  pantha: ["blog", "changelog", "use-cases", "coming-soon", "skills", "docs"],
} as const satisfies Record<ContentEntity, readonly ContentKind[]>;

export type PanthaIndexKind = Exclude<(typeof kindsOf.pantha)[number], "blog">;

// Display name of an entity, e.g. for llms.txt and the Topic filter.
export const entityNames = {
  company: "Qyrotec",
  pantha: "Pantha",
} as const satisfies Record<ContentEntity, string>;

// Singular names for card badges and the Type filter.
export const kindLabels = {
  blog: "Blog",
  changelog: "Changelog",
  "use-cases": "Use case",
  "coming-soon": "Coming soon",
  skills: "Skill",
  docs: "Docs",
} as const satisfies Record<ContentKind, string>;

// Index page heading and intro. Index pages that are only a list of links count as
// thin content; a sentence of unique intro text gives them something to rank for and
// a real meta description.
export const kindIndexes = {
  blog: {
    label: "Blog",
    intro:
      "Articles from the Qyrotec team, plus the latest releases, use cases and news from our products.",
  },
  changelog: {
    label: "Changelog",
    intro: "Every Pantha release: new features, fixes and improvements.",
  },
  "use-cases": {
    label: "Use cases",
    intro:
      "How teams use Pantha across industries and workflows, from engineering to operations.",
  },
  "coming-soon": {
    label: "Coming soon",
    intro: "Pantha features in development. None of these are available yet.",
  },
  skills: {
    label: "Skills",
    intro:
      "Agent skill files for Pantha. Copy or download the markdown to use one.",
  },
  docs: {
    label: "Docs",
    intro: "Setup guides and product documentation for Pantha.",
  },
} as const satisfies Record<ContentKind, { label: string; intro: string }>;

// Non-content pages, so menus and footers never hand-type a path.
export const pages = {
  home: "/",
  about: "/#about",
  contact: "/contact",
  products: "/products",
  terms: "/terms",
  privacy: "/privacy",
  cookie: "/cookie",
  pantha: {
    overview: "/products/pantha",
    features: "/products/pantha#features",
    videos: "/products/pantha#videos",
    pricing: "/products/pantha#pricing",
    rates: "/products/pantha/rates",
    downloads: "/products/pantha/downloads",
  },
} as const;

function basePathOf(entity: ContentEntity): string {
  return entity === "company" ? "" : `/products/${entity}`;
}

// URLs mirror the content folders: /blog/<slug> and /products/<entity>/<kind>/<slug>.
export const href = {
  index: (entity: ContentEntity, kind: ContentKind) =>
    kind === "blog" ? "/blog" : `${basePathOf(entity)}/${kind}`,
  entry: ({ entity, kind, slug }: ContentRef) =>
    `${basePathOf(entity)}/${kind}/${slug}`,
  markdown: (ref: ContentRef) => `${href.entry(ref)}.md`,
  absolute: (pathname: string) => `${SITE_URL}${pathname}`,
};
