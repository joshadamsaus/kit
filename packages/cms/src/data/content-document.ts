import { z } from "zod";

// The intention of this data schema is to replicate the file based content
// structure (collection/slug), supported file types (.md, .mdx etc.)
// and standardised frontmatter (metadata) for rendering a piece of static content.

// Letters or digits, then zero or more "-letters-or-digits". No empty or doubled hyphens.
const kebabCaseSchema = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase kebab-case");

// The folder an entry is in, relative to contentRoot: "blog" or "products/pantha/docs".
export const contentCollectionSchema = z
  .string()
  .regex(
    /^[a-z0-9]+(?:[-/][a-z0-9]+)*$/,
    "Use lowercase kebab-case folders, separated by /",
  );

// `.md` for plain markdown, `.mdx` when an entry embeds components from
// the site's mdx-components.tsx.
export const contentFileExtensions = ["md", "mdx"] as const;
export const contentFileExtensionSchema = z.enum(contentFileExtensions);
export type ContentFileExtension = z.infer<typeof contentFileExtensionSchema>;

// The file name without its extension.
export const contentSlugSchema = kebabCaseSchema;

// YYYY-MM-DD. YAML parsers may turn unquoted dates into Date objects.
const contentDateSchema = z.preprocess(
  (value) => (value instanceof Date ? value.toISOString().slice(0, 10) : value),
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Dates are YYYY-MM-DD"),
);

// The YAML header of every content file. Every field is required.
export const contentFrontmatterSchema = z.object({
  // Page heading, <title> and card title.
  title: z.string().min(1),
  // Meta description, card text and llms.txt summary.
  description: z.string().min(1),
  // First published. Collections sorts newest-first and shows as "Published".
  createdAt: contentDateSchema,
  // Last meaningful edit. Shows as "Updated" and becomes the sitemap
  // lastModified, so only bump it for real changes.
  updatedAt: contentDateSchema,
  // Content version, e.g. the release number of a changelog entry.
  version: z.string().min(1),
  // Position in collections with `sortBy: "order"`. Lower comes first.
  order: z.number().int(),
  // Keys of the `authors` passed to getAuthors, shown in bylines and cards.
  authors: z.array(z.string()).min(1),
  // Hidden from production builds; shown in local dev and preview deployments.
  draft: z.boolean(),
  // Entry paths shown under "More to read", e.g. "/products/pantha/use-cases/team-ai-rollout".
  // Empty leaves the choice to the site.
  related: z.array(z.string().startsWith("/")),
});
export type ContentFrontmatter = z.infer<typeof contentFrontmatterSchema>;

// Identifies one entry, and with the extension locates its file.
export const contentRefSchema = z.object({
  collection: contentCollectionSchema,
  slug: contentSlugSchema,
});
export type ContentRef = z.infer<typeof contentRefSchema>;

export const contentDocumentSchema = contentRefSchema.extend({
  extension: contentFileExtensionSchema,
  meta: contentFrontmatterSchema,
  // Source without frontmatter.
  body: z.string(),
});
export type ContentDocument = z.infer<typeof contentDocumentSchema>;

// List views: everything but the body, so bodies stay out of client bundles.
export const contentSummarySchema = contentDocumentSchema.omit({ body: true });
export type ContentSummary = z.infer<typeof contentSummarySchema>;

export const authorLinkKinds = ["x", "linkedin", "github", "website"] as const;

export const authorSchema = z.object({
  name: z.string().min(1),
  links: z.array(
    z.object({ kind: z.enum(authorLinkKinds), url: z.string().url() }),
  ),
});
export type Author = z.infer<typeof authorSchema>;
