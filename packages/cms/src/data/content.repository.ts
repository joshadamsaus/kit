import matter from "gray-matter";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import type { EntitiesConfig } from "../config";
import {
  type ContentDocument,
  type ContentEntity,
  type ContentKind,
  type ContentRef,
  contentDocumentSchema,
  contentFileExtensions,
  contentRefSchema,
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

// The folder layout mirrors the URL: <kind> for the company (/blog),
// products/<entity>/<kind> for each product.
export function dirOf({
  entity,
  kind,
}: Pick<ContentRef, "entity" | "kind">): string {
  return entity === "company"
    ? kind
    : path.posix.join("products", entity, kind);
}

// ENOENT: the file or folder doesn't exist, so there's no content. Anything else is a real failure.
function isMissing(err: unknown): boolean {
  return (err as NodeJS.ErrnoException).code === "ENOENT";
}

async function attemptReadFile(file: string): Promise<string | null> {
  try {
    return await readFile(file, "utf8");
  } catch (err) {
    if (isMissing(err)) {
      return null;
    }
    throw err;
  }
}

async function attemptReadDirectory(dir: string): Promise<string[]> {
  try {
    return await readdir(dir);
  } catch (err) {
    if (isMissing(err)) {
      return [];
    }
    throw err;
  }
}

export function createContentRepository({
  contentRoot,
  entities,
}: {
  contentRoot: string;
  entities: EntitiesConfig;
}) {
  async function read(ref: ContentRef): Promise<ContentDocument | null> {
    for (const extension of contentFileExtensions) {
      const file = path.join(
        contentRoot,
        dirOf(ref),
        `${ref.slug}.${extension}`,
      );
      const raw = await attemptReadFile(file);
      if (raw === null) continue;
      const { data, content } = matter(raw);
      return validate({ ...ref, extension, meta: data, body: content });
    }
    return null;
  }

  // Refs come from URLs, so they're checked before being used in a file path.
  async function get(ref: ContentRef): Promise<ContentDocument | null> {
    const isValid = contentRefSchema.safeParse(ref).success;
    const isPublished = entities[ref.entity]?.kinds.includes(ref.kind);
    return isValid && isPublished ? read(ref) : null;
  }

  async function listByKind(entity: ContentEntity, kind: ContentKind) {
    const files = await attemptReadDirectory(
      path.join(contentRoot, dirOf({ entity, kind })),
    );
    const slugs = files
      .filter((file) => CONTENT_FILE.test(file))
      .map((file) => file.replace(CONTENT_FILE, ""));
    const documents = await Promise.all(
      slugs.map((slug) => read({ entity, kind, slug })),
    );
    return documents.filter((document) => document !== null);
  }

  async function list() {
    const lists = Object.entries(entities).flatMap(([entity, { kinds }]) => {
      return kinds.map((kind) => listByKind(entity, kind));
    });
    return (await Promise.all(lists)).flat();
  }

  return { get, list, listByKind };
}

export type ContentRepository = ReturnType<typeof createContentRepository>;
