import type {
  CollectionConfig,
  CollectionsConfig,
} from "../data/collection-config";
import {
  type ContentDocument,
  type ContentRef,
} from "../data/content-document";
import type { ContentRepository } from "../data/content.repository";

export class ContentUnavailableError extends Error {
  readonly name = "ContentUnavailableError";
}

type ContentLogger = Pick<Console, "error">;

function message(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

function isMissing(err: unknown): boolean {
  return (err as NodeJS.ErrnoException).code === "ENOENT";
}

function newestFirst(a: ContentDocument, b: ContentDocument): number {
  return (
    b.meta.createdAt.localeCompare(a.meta.createdAt) ||
    a.slug.localeCompare(b.slug)
  );
}

export function createContentService({
  repository,
  collections,
  includeDrafts,
  logger = console,
}: {
  repository: ContentRepository;
  collections: CollectionsConfig;
  includeDrafts: boolean;
  logger?: ContentLogger;
}) {
  function isVisible(document: ContentDocument): boolean {
    return includeDrafts || !document.meta.draft;
  }

  function sort(
    documents: ContentDocument[],
    sortBy: CollectionConfig["sortBy"] = "newest",
  ): ContentDocument[] {
    return [...documents].sort((a, b) =>
      sortBy === "order" ? a.meta.order - b.meta.order : newestFirst(a, b),
    );
  }

  // Null when there's no such entry, or it's a hidden draft.
  async function get(ref: ContentRef): Promise<ContentDocument | null> {
    try {
      const document = await repository.getByRef(ref);
      return isVisible(document) ? document : null;
    } catch (err) {
      if (isMissing(err)) return null;
      logger.error(
        `Failed to get content: ${ref.collection}/${ref.slug} with message: ${message(err)}`,
      );
      throw new ContentUnavailableError("Unable to read content store");
    }
  }

  // Every collection's entries together, newest first.
  async function list(): Promise<ContentDocument[]> {
    try {
      const documents = await repository.list();
      return sort(documents.filter(isVisible));
    } catch (err) {
      logger.error(`Failed to list content with message: ${message(err)}`);
      throw new ContentUnavailableError("Unable to read content store");
    }
  }

  async function listByCollection(
    collection: string,
  ): Promise<ContentDocument[]> {
    try {
      const documents = await repository.listByCollection({ collection });
      return sort(documents.filter(isVisible), collections[collection]?.sortBy);
    } catch (err) {
      if (isMissing(err)) return [];
      logger.error(
        `Failed to list content: ${collection} with message: ${message(err)}`,
      );
      throw new ContentUnavailableError("Unable to read content store");
    }
  }

  return { get, list, listByCollection };
}

export type ContentService = ReturnType<typeof createContentService>;
