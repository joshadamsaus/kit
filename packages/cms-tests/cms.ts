import type { Author } from "@joshadamsaus/cms/data/content-document";
import { createCms } from "@joshadamsaus/cms/domain/create-cms";
import { createContentMetadata } from "@joshadamsaus/cms/presentation/content-metadata";
import path from "node:path";

export const collections = {
  blog: { label: "Blog", intro: "News from the Acme team." },
  empty: { label: "Empty", intro: "A collection without any entries." },
  "products/rocket/docs": {
    label: "Rocket docs",
    intro: "How to fly the rocket.",
    sortBy: "order",
  },
} as const;

export const authors: Record<string, Author> = {
  sam: {
    name: "Sam Rivers",
    links: [{ kind: "github", url: "https://github.example/sam" }],
  },
  alex: { name: "Alex Stone", links: [] },
};

export const cms = createCms({
  contentRoot: path.join(process.cwd(), "content"),
  collections,
  includeDrafts: false,
});

// ["products", "rocket", "docs", "start"] is the entry "start" in "products/rocket/docs".
export function getEntry(path: string[]) {
  return cms.get({
    collection: path.slice(0, -1).join("/"),
    slug: path.at(-1) ?? "",
  });
}

export const { collectionMetadata, contentMetadata } = createContentMetadata({
  site: { name: "Acme" },
  collections,
});

export function isCollection(path: string): path is keyof typeof collections {
  return Object.hasOwn(collections, path);
}
