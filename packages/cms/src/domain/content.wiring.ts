import { useContentRepository } from "../data/content.repository";
import { type ContentVisibility, useContentService } from "./content.service";

// Drafts only in local dev and preview deployments; anything unknown (e.g. a
// build without VERCEL_ENV) hides them.
export function visibilityFor(env: {
  NODE_ENV?: string;
  VERCEL_ENV?: string;
}): ContentVisibility {
  return env.NODE_ENV === "development" || env.VERCEL_ENV === "preview"
    ? "all"
    : "published";
}

export function createContentService({ contentRoot }: { contentRoot: string }) {
  const visibility = visibilityFor(process.env);
  const repository = useContentRepository({ contentRoot });
  return useContentService({ repository, visibility });
}
