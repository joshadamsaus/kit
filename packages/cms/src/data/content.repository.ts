import matter from "gray-matter";
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import {
  type ContentDocument,
  type ContentRef,
  contentDocumentSchema,
} from "./content-document";

const CONTENT_FILE = /\.(md|mdx)$/;

function validate(item: unknown): ContentDocument {
  const res = contentDocumentSchema.safeParse(item);
  if (!res.success) {
    throw new Error(
      `Zod validation failed for ContentDocument: ${JSON.stringify(res.error.format(), null, 2)}`,
    );
  }
  return res.data;
}

export function createContentRepository({
  contentRoot,
}: {
  contentRoot: string;
}) {
  // blog/hello is the entry "hello" in the collection "blog"
  // pantha/blog/hello is the entry "hello" in the collection "pantha/blog"
  async function get({
    collection,
    slug,
  }: ContentRef): Promise<ContentDocument> {
    const md = `${contentRoot}/${collection}/${slug}.md`;
    const mdx = `${contentRoot}/${collection}/${slug}.mdx`;
    const isMdx = existsSync(mdx);
    const raw = await readFile(isMdx ? mdx : md, "utf8");
    const { data, content } = matter(raw);
    return validate({
      collection,
      slug,
      extension: isMdx ? "mdx" : "md",
      meta: data,
      body: content,
    });
  }

  async function listByCollection({
    collection,
  }: {
    collection: string;
  }): Promise<ContentDocument[]> {
    const files = await readdir(`${contentRoot}/${collection}`);
    return Promise.all(
      files
        .filter((file) => CONTENT_FILE.test(file))
        .map((file) => get({ collection, slug: path.parse(file).name })),
    );
  }

  // Every content file under contentRoot.
  async function list(): Promise<ContentDocument[]> {
    const files = await readdir(contentRoot, { recursive: true });
    return Promise.all(
      files
        .filter((file) => CONTENT_FILE.test(file))
        .map((file) => path.parse(file))
        .map(({ dir, name }) => get({ collection: dir, slug: name })),
    );
  }

  return { get, list, listByCollection };
}

export type ContentRepository = ReturnType<typeof createContentRepository>;
