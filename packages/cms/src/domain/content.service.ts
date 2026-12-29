import { type EntitiesConfig, type KindConfig, kindConfigOf } from "../config";
import type {
  ContentDocument,
  ContentEntity,
  ContentKind,
  ContentRef,
} from "../data/content-document";
import type { ContentRepository } from "../data/content.repository";

export class ContentNotFoundError extends Error {
  readonly name = "ContentNotFoundError";
}

export class ContentUnavailableError extends Error {
  readonly name = "ContentUnavailableError";
}

// "all" shows drafts: local dev and preview deployments, so content pull
// requests can be reviewed before publishing.
export type ContentVisibility = "published" | "all";

type ContentLogger = Pick<Console, "error" | "warn">;

function refName({ entity, kind, slug }: ContentRef): string {
  return `${entity}/${kind}/${slug}`;
}

function message(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

function newestFirst(a: ContentDocument, b: ContentDocument): number {
  return (
    b.meta.createdAt.localeCompare(a.meta.createdAt) ||
    a.slug.localeCompare(b.slug)
  );
}

export function createContentService({
  repository,
  entities,
  visibility,
  logger = console,
}: {
  repository: ContentRepository;
  entities: EntitiesConfig;
  visibility: ContentVisibility;
  logger?: ContentLogger;
}) {
  function isVisible(document: ContentDocument): boolean {
    return visibility === "all" || !document.meta.draft;
  }

  function sort(
    documents: ContentDocument[],
    sortBy: KindConfig["sortBy"] = "newest",
  ): ContentDocument[] {
    return [...documents].sort((a, b) =>
      sortBy === "order" ? a.meta.order - b.meta.order : newestFirst(a, b),
    );
  }

  async function get(ref: ContentRef): Promise<ContentDocument | null> {
    try {
      const document = await repository.get(ref);
      return document && isVisible(document) ? document : null;
    } catch (err) {
      logger.error(
        `Failed to get content: ${refName(ref)} with message: ${message(err)}`,
      );
      throw new ContentUnavailableError("Unable to read content store");
    }
  }

  async function getOrThrow(ref: ContentRef): Promise<ContentDocument> {
    const document = await get(ref);
    if (!document) {
      logger.warn(`Content not found: ${refName(ref)}`);
      throw new ContentNotFoundError(`Content ${refName(ref)} not found`);
    }
    return document;
  }

  async function listByKind(entity: ContentEntity, kind: ContentKind) {
    try {
      const documents = await repository.listByKind(entity, kind);
      const { sortBy } = kindConfigOf(entities, { entity, kind }) ?? {};
      return sort(documents.filter(isVisible), sortBy);
    } catch (err) {
      logger.error(
        `Failed to list content: ${entity}/${kind} with message: ${message(err)}`,
      );
      throw new ContentUnavailableError("Unable to read content store");
    }
  }

  async function list() {
    try {
      const documents = await repository.list();
      return sort(documents.filter(isVisible));
    } catch (err) {
      logger.error(`Failed to list content with message: ${message(err)}`);
      throw new ContentUnavailableError("Unable to read content store");
    }
  }

  return { get, getOrThrow, list, listByKind };
}

export type ContentService = ReturnType<typeof createContentService>;
