import Link from "next/link";
import type { ContentDocument } from "../data/content-document";
import { contentPath, formatDate } from "../domain/content-views";
import { ContentListEmpty } from "./content-list-empty";

// One row per release: its version and date in a narrow column, then its title and
// description. On phones, the version and date are above the title.
export function ChangelogList({ documents }: { documents: ContentDocument[] }) {
  if (documents.length === 0) return <ContentListEmpty />;

  return (
    <ul className="flex flex-col">
      {documents.map((document) => {
        const { meta } = document;
        return (
          <li key={contentPath(document)} className="border-b">
            <Link
              href={contentPath(document)}
              className="grid gap-2 py-6 transition-opacity hover:opacity-50 sm:grid-cols-[10rem_1fr]"
            >
              <div className="flex gap-3 text-sm text-muted-foreground sm:flex-col sm:gap-1">
                <span className="text-[#00a3ff]">{meta.version}</span>
                <time dateTime={meta.createdAt}>
                  {formatDate(meta.createdAt)}
                </time>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xl font-semibold">{meta.title}</span>
                <span className="text-muted-foreground">
                  {meta.description}
                </span>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
