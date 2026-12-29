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
  // `file` is relative to contentRoot.
  // blog/hello.md is the entry "hello" in the collection "blog"
  // pantha/blog/hello.md is the entry "hello" in the collection "pantha/blog"
  async function get(file: string): Promise<ContentDocument> {
    const { dir, name, ext } = path.parse(file);
    const raw = await readFile(`${contentRoot}/${file}`, "utf8");
    const { data, content } = matter(raw);
    return validate({
      collection: dir,
      slug: name,
      extension: ext.slice(1),
      meta: data,
      body: content,
    });
  }

  // A ref doesn't say whether the file is .md or .mdx.
  async function getByRef({
    collection,
    slug,
  }: ContentRef): Promise<ContentDocument> {
    const md = `${collection}/${slug}.md`;
    const mdx = `${collection}/${slug}.mdx`;
    const isMdx = existsSync(`${contentRoot}/${mdx}`);
    return get(isMdx ? mdx : md);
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
        .map((file) => get(`${collection}/${file}`)),
    );
  }

  // Every content file under contentRoot.
  async function list(): Promise<ContentDocument[]> {
    const files = await readdir(contentRoot, { recursive: true });
    return Promise.all(
      files.filter((file) => CONTENT_FILE.test(file)).map((file) => get(file)),
    );
  }

  return { get, getByRef, list, listByCollection };
}

export type ContentRepository = ReturnType<typeof createContentRepository>;
