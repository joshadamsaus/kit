import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import {
  type ContentDocument,
  type ContentEntity,
  type ContentKind,
  type ContentRef,
  contentDocumentSchema,
  contentEntities,
  contentFileExtensions,
} from "../data/content-document";
import matter from "gray-matter";
import { kindsOf } from "../domain/site-routes";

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

// The folder layout mirrors the URL: <kind> for the company (/blog),
// products/<entity>/<kind> for each product.
export function dirOf({
  entity,
  kind,
}: Pick<ContentRef, "entity" | "kind">): string {
  return entity === "company" ? kind : path.posix.join("products", entity, kind);
}

export function useContentRepository({ contentRoot }: { contentRoot: string }) {
  async function get(ref: ContentRef): Promise<ContentDocument | null> {
    for (const extension of contentFileExtensions) {
      const file = path.join(contentRoot, dirOf(ref), `${ref.slug}.${extension}`);
      const raw = await readFile(file, "utf8").catch(() => null);
      if (raw === null) continue;
      const { data, content } = matter(raw);
      return validate({ ...ref, extension, meta: data, body: content });
    }
    return null;
  }

  async function listByKind(entity: ContentEntity, kind: ContentKind) {
    const files = await readdir(
      path.join(contentRoot, dirOf({ entity, kind })),
    ).catch(() => [] as string[]);
    const slugs = files
      .filter((file) => CONTENT_FILE.test(file))
      .map((file) => file.replace(CONTENT_FILE, ""));
    const documents = await Promise.all(
      slugs.map((slug) => get({ entity, kind, slug })),
    );
    return documents.filter((document) => document !== null);
  }

  async function list() {
    const pairs = contentEntities.flatMap((entity) =>
      kindsOf[entity].map((kind) => ({ entity, kind })),
    );
    return (
      await Promise.all(
        pairs.map(({ entity, kind }) => listByKind(entity, kind)),
      )
    ).flat();
  }

  return { get, list, listByKind };
}

export type ContentRepository = ReturnType<typeof useContentRepository>;
