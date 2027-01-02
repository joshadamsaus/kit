import { AvatarGroup } from "@joshadamsaus/ui/components/avatar-group";
import { Badge } from "@joshadamsaus/ui/components/ui/badge";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@joshadamsaus/ui/components/ui/card";
import type { ReactNode } from "react";
import type { CollectionsConfig } from "../data/collection-config";
import type { Author, ContentDocument } from "../data/content-document";
import { contentPath, formatDate, getAuthors } from "../domain/content-views";
import type { LinkComponent } from "./content-article-layout";

// One entry as a card, used by the list page and "More to read".
export function ContentCard({
  document,
  collections,
  authors,
  linkComponent: Link = "a",
}: {
  document: ContentDocument;
  collections: CollectionsConfig;
  authors: Record<string, Author>;
  linkComponent?: LinkComponent;
}) {
  const { meta } = document;
  const people = getAuthors(document, authors);

  return (
    <Link href={contentPath(document)} className="block">
      <Card className="h-full transition-colors hover:bg-accent">
        <CardHeader className="gap-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Badge variant="outline">
              {collections[document.collection]?.label ?? document.collection}
            </Badge>
            <time
              dateTime={meta.createdAt}
              className="text-xs text-muted-foreground"
            >
              {formatDate(meta.createdAt)}
            </time>
          </div>
          <CardTitle className="text-lg leading-snug">{meta.title}</CardTitle>
          <CardDescription className="line-clamp-3">
            {meta.description}
          </CardDescription>
        </CardHeader>
        <CardFooter className="mt-auto gap-2 text-xs text-muted-foreground">
          <AvatarGroup people={people} />
          <span>{people.map(({ name }) => name).join(", ")}</span>
        </CardFooter>
      </Card>
    </Link>
  );
}

export function ContentCardGrid({ children }: { children: ReactNode }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">{children}</div>
  );
}
