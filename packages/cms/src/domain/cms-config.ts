import { z } from "zod";
import {
  type ContentRef,
  contentCollectionSchema,
} from "../data/content-document";

export const collectionConfigSchema = z.object({
  // The name and intro of the page that lists the entries, e.g. /blog.
  // The intro is also its meta description.
  label: z.string().min(1),
  intro: z.string().min(1),
  // "newest" (the default) sorts by createdAt, "order" by the `order` frontmatter field.
  sortBy: z.enum(["newest", "order"]).optional(),
  // The product it's about, shown in page titles: "Title · Product · Site".
  product: z.string().min(1).optional(),
});

export type CollectionConfig = z.infer<typeof collectionConfigSchema>;

// A collection's name (key) is its folder path. So it supports any
// file and folder structure for managing content
// content/
// ├── blog/                    → "blog"
// └── products/pantha/
//     ├── blog/                → "products/pantha/blog"
//     ├── docs/                → "products/pantha/docs"
//     ├── skills/              → "products/pantha/skills"
//     └── changelog/           → "products/pantha/changelog"
export const collectionsConfigSchema = z.record(
  contentCollectionSchema,
  collectionConfigSchema,
);

export type CollectionsConfig = z.infer<typeof collectionsConfigSchema>;

// The site's URLs for its content, as paths from the root.
// A plain type, as these are functions rather than data.
export type ContentHref = {
  entry: (ref: ContentRef) => string;
  // The plain markdown copy of an entry.
  markdown: (ref: ContentRef) => string;
};
