import { z } from "zod";
import { contentCollectionSchema } from "./content-document";

export const collectionConfigSchema = z.object({
  // The name and intro of the page that lists the entries, e.g. /blog.
  // The intro is also its meta description.
  label: z.string().min(1),
  intro: z.string().min(1),
  // "newest" (the default) sorts by createdAt, "order" by the `order` frontmatter field.
  sortBy: z.enum(["newest", "order"]).optional(),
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
