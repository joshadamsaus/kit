import Link from "next/link";
import type { ContentDocument } from "../data/content-document";
import { contentPath } from "../domain/content-views";
import { ContentListEmpty } from "./content-list-empty";

// One row per entry: its title and description, e.g. for docs or use cases.
export function ContentRowList({
  documents,
}: {
  documents: ContentDocument[];
}) {
  if (documents.length === 0) return <ContentListEmpty />;

  return (
    <ul className="flex flex-col">
      {documents.map((document) => (
        <li key={contentPath(document)} className="border-b">
          <Link
            href={contentPath(document)}
            className="flex flex-col gap-1 py-4 transition-opacity hover:opacity-50"
          >
            <span className="text-base">{document.meta.title}</span>
            <span className="text-sm text-muted-foreground">
              {document.meta.description}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
