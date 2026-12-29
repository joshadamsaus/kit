import { type EntitiesConfig, type KindConfig, kindConfigOf } from "../config";
import type {
  ContentDocument,
  ContentEntity,
  ContentKind,
  ContentRef,
} from "../data/content-document";
import type { ContentRepository } from "../data/content.repository";

export class ContentUnavailableError extends Error {
  readonly name = "ContentUnavailableError";
}

// "all" shows drafts: local dev and preview deployments, so content pull
// requests can be reviewed before publishing.
export type ContentVisibility = "published" | "all";

type ContentLogger = Pick<Console, "error">;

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

  // Null when there's no such entry, or the site doesn't publish it.
  async function get(ref: ContentRef): Promise<ContentDocument | null> {
    if (!kindConfigOf(entities, ref)) return null;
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

  async function listByKind(entity: ContentEntity, kind: ContentKind) {
    const config = kindConfigOf(entities, { entity, kind });
    if (!config) return [];
    try {
      const documents = await repository.listByKind(entity, kind);
      return sort(documents.filter(isVisible), config.sortBy);
    } catch (err) {
      logger.error(
        `Failed to list content: ${entity}/${kind} with message: ${message(err)}`,
      );
      throw new ContentUnavailableError("Unable to read content store");
    }
  }

  async function list() {
    try {
      const lists = Object.entries(entities).flatMap(([entity, { kinds }]) => {
        return Object.keys(kinds).map((kind) => {
          return repository.listByKind(entity, kind);
        });
      });
      const documents = (await Promise.all(lists)).flat();
      return sort(documents.filter(isVisible));
    } catch (err) {
      logger.error(`Failed to list content with message: ${message(err)}`);
      throw new ContentUnavailableError("Unable to read content store");
    }
  }

  return { get, list, listByKind };
}

export type ContentService = ReturnType<typeof createContentService>;
