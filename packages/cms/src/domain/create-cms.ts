import type { CollectionsConfig } from "../data/collection-config";
import { createContentRepository } from "../data/content.repository";
import { createContentService } from "./content.service";

// The content service, reading from the files in contentRoot. Server only.
export function createCms({
  contentRoot,
  collections,
  includeDrafts,
}: {
  contentRoot: string;
  collections: CollectionsConfig;
  includeDrafts: boolean;
}) {
  const repository = createContentRepository({ contentRoot });
  return createContentService({ repository, collections, includeDrafts });
}
