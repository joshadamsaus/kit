import matter from "gray-matter";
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
  // `file` is the full path relative to contentRoot.
  // blog/hello.md is the entry "hello" in the collection "blog".
  // or pantha/blog/hello.md is the entry "hello" in the collection "pantha/blog"
  async function read(file: string): Promise<ContentDocument> {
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

  // Every content file under contentRoot.
  async function list(): Promise<ContentDocument[]> {
    const files = await readdir(contentRoot, { recursive: true });
    return Promise.all(
      files.filter((file) => CONTENT_FILE.test(file)).map(read),
    );
  }

  // Searches the list, so a ref from a URL is never used as a file path.
  async function get({
    collection,
    slug,
  }: ContentRef): Promise<ContentDocument | null> {
    const documents = await list();
    return (
      documents.find((document) => {
        return document.collection === collection && document.slug === slug;
      }) ?? null
    );
  }

  return { get, list };
}

export type ContentRepository = ReturnType<typeof createContentRepository>;
