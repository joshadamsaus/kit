import { AvatarGroup } from "@joshadamsaus/ui/components/avatar-group";
import { Spacer } from "@joshadamsaus/ui/components/spacer";
import { SubTitleText, textVariants } from "@joshadamsaus/ui/components/text";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@joshadamsaus/ui/components/ui/breadcrumb";
import { Globe } from "lucide-react";
import Link from "next/link";
import { FaGithub, FaLinkedin, FaXTwitter } from "react-icons/fa6";
import type { CollectionsConfig } from "../data/collection-config";
import type { Author, ContentDocument } from "../data/content-document";
import { collectionLabel, getAuthors } from "../domain/content-views";

const linkIcons = {
  x: FaXTwitter,
  linkedin: FaLinkedin,
  github: FaGithub,
  website: Globe,
} as const satisfies Record<Author["links"][number]["kind"], unknown>;

function AuthorLinks({ author }: { author: Author }) {
  return (
    <span className="inline-flex items-center gap-1.5 pl-2 align-middle">
      {author.links.map(({ kind, url }) => {
        const Icon = linkIcons[kind];
        return (
          <a
            key={url}
            href={url}
            target="_blank"
            rel="noreferrer"
            aria-label={`${author.name} on ${kind}`}
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            <Icon className="size-3.5" />
          </a>
        );
      })}
    </span>
  );
}

// The breadcrumb, title, description and authors at the top of an entry's page.
export function ContentArticleHeader({
  document,
  collections,
  authors,
  eyebrow,
}: {
  document: ContentDocument;
  // For the collection's label in the breadcrumb.
  collections: CollectionsConfig;
  authors: Record<string, Author>;
  // Small text above the title, e.g. "Use case" or "Version 1.2".
  eyebrow?: string;
}) {
  const { meta, collection } = document;
  const people = getAuthors(document, authors);

  return (
    <>
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/">Home</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href={`/${collection}`}>
                {collectionLabel(collection, collections)}
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{meta.title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <header className="max-w-3xl py-6">
        {eyebrow && <p className="pb-2 text-sm text-[#00a3ff]">{eyebrow}</p>}
        <h1 className={textVariants({ variant: "title" })}>{meta.title}</h1>
        <Spacer size={12} />
        <SubTitleText>{meta.description}</SubTitleText>
        <div className="flex items-center gap-3 pt-6 text-sm">
          <AvatarGroup
            people={people}
            className="*:data-[slot=avatar]:size-8"
          />
          <div className="flex flex-col">
            {people.map((author) => (
              <span key={author.name}>
                <span className="font-medium">{author.name}</span>
                <AuthorLinks author={author} />
              </span>
            ))}
          </div>
        </div>
      </header>
    </>
  );
}
